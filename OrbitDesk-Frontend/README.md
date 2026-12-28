# OrbitDesk V1 — Frontend rewrite

This is a complete, original React/Vite frontend for your existing Spring Boot and MySQL task backend. It uses a portal-style top navigation, service cards, and a navy-and-white design. It does not require a redesign of your Java database model or task APIs.

## Option A: Replace your existing frontend (recommended)

1. Make a backup or Git commit of your current `orbitdesk-frontend`.
2. Extract the ZIP. Copy the **contents of this project's `src/` directory** into your existing frontend's `src/` directory. Allow replacement of existing files with the same names. Remove any unused old UI components only if you are sure they are not referenced.
3. The new `main.jsx` imports `App.jsx`, which imports `App.css`. Your previous global CSS is not imported.
4. In your existing terminal, install any missing libraries:
   ```bash
   npm install axios react-router-dom
   npm run dev
   ```
5. Run your existing Spring Boot application on port 8080. Open the local Vite address shown in the terminal.

React 18+ and React Router 6+ support the APIs used here. If your existing Vite setup works, you do not need to replace your package.json or Vite configuration.

## Option B: Run this as a separate frontend project

Extract the folder, open it in VS Code, then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. If you want to change the backend URL, copy `.env.example` to `.env` and set `VITE_API_BASE_URL`. Restart Vite after changing the environment file.

For a production build: `npm run build`.

## Backend contract

The task API paths and DTO fields below match the controller, entity and DTOs you shared:

| Operation | HTTP | Path | Body |
| --- | --- | --- | --- |
| List | GET | /tasks/getTasks | — |
| Details | GET | /tasks/getTask/{id} | — |
| Create | POST | /tasks/createTask | CreateTaskDTO |
| Edit | PUT | /tasks/updateTask/{id} | UpdateTaskDTO |
| Delete | DELETE | /tasks/deleteTask/{id} | — |

All task requests include `Authorization: Bearer <token>`, read from the existing `localStorage.token` key.

Creation sends:

```json
{
  "taskName": "Complete OrbitDesk",
  "taskDescription": "Test the frontend workflow",
  "taskPriority": "HIGH",
  "taskDueDate": null
}
```

The backend creates tasks with PENDING status. Editing sends the same fields plus taskStatus (PENDING, IN_PROGRESS or COMPLETED). Due date/time is sent as a LocalDateTime string (e.g. 2026-12-30T18:30:00), or null when unset. There is intentionally no UTC conversion.

The UI assumes the GET response is an array of objects containing taskId, taskName, taskDescription, taskStatus, taskPriority, taskDueDate and taskCreateTime. The UI does not need taskOwner. Description and name are capped at 255 characters to match typical JPA String column defaults; increase them only if the database schema supports longer values.

### Authentication: verify your existing API contract

Your full AuthController/Login/Register source wasn't provided. The new authentication service assumes:

- POST /auth/login with { email, password }.
- POST /auth/register with { fullName, email, password }.
- Login returns a raw JWT string or a JSON object with a token, accessToken, jwt, or jwtToken field.
- Registration returns HTTP success.

If your old login or register implementation uses different paths, JSON fields or response shapes, update **src/services/authService.js** to match it. You can also keep your existing working login and registration logic and reuse the new AuthLayout and styles. This frontend retains the original token storage key.

The profile page shows only the local login identity (email, and fullName if supplied in the login response). It does not invent a profile API or allow changing account information.

## Files and responsibilities

```
src/
├── App.jsx                   # Routes
├── App.css                   # Complete responsive styling
├── main.jsx                  # React entry point
├── pages/
│   ├── Login.jsx             # Sign-in form
│   ├── Register.jsx          # Registration form
│   ├── ProtectedRoute.jsx     # Redirects unauthenticated visitors
│   └── Dashboard.jsx         # Shared portal, tasks, CRUD logic and statistics
├── components/
│   ├── AuthLayout.jsx        # Shared layout for login/register
│   ├── Brand.jsx
│   ├── Header.jsx            # Top navigation
│   ├── Footer.jsx
│   ├── Modal.jsx             # Reusable accessible native dialog
│   ├── TaskForm.jsx          # Create/edit, priority, status and optional date
│   ├── TaskTable.jsx         # Dynamic tasks table and actions
│   └── TaskDetails.jsx       # Fetch and display a task by ID
├── services/
│   ├── api.js                # Axios setup and auth headers
│   ├── authService.js        # Authentication and local session
│   └── taskService.js        # All task API calls
└── utils/
    └── tasks.js              # Status, sorting, searching, filtering and payloads
```

The Overview page shows counts and the five latest tasks by creation time. My Tasks supports combined search/status/priority filtering. In progress opens the filtered task list. Click a task name to open details, Edit to change its fields, and Delete to confirm removal.

After a successful mutation, the frontend requests the updated task list again. Counts and task rows update together. If refresh fails after the operation succeeds, the notice indicates success and the error explains that the displayed tasks may be stale; select Retry.

## End-to-end testing checklist

Do the complete workflow in your local environment with Spring Boot and MySQL running:

1. Register a test account, then log in.
2. Create a task with name, description and HIGH priority. Leave due date blank. Verify status is PENDING, due date is null and total/pending counts increase.
3. Click its name to view task details; inspect GET /tasks/getTask/{id} in DevTools.
4. Edit it and set status to IN_PROGRESS, change priority and set a due date. Verify the PUT request returns HTTP success and counts move from Pending to In progress.
5. Edit again, set status to COMPLETED and clear the due date. Verify completed count increases and the due date is null.
6. Use status/priority filters and search, then clear filters.
7. Try Delete, cancel once, then confirm. Verify DELETE returns 204 and the task disappears.
8. Sign out, sign in again, and verify the remaining tasks persist.
9. Create a second account. Confirm that it cannot view, edit or delete the first account's tasks, including direct API requests using the second token.
10. Stop the backend and try refreshing the list; verify the error message and retry after restarting.
11. Try opening /dashboard after signing out; confirm redirection to /login.

Run the included local JavaScript utility tests with:

```bash
npm test
```

These tests cover statistics, filters, sorting, DTO/date-time payload construction, and API request methods, paths, headers and bodies with a mocked Axios adapter. They do not test your live Spring Boot application.

## Important backend cleanup before deployment

These two items are independent of the UI rewrite:

1. Remove the mutable shared `allTasks` instance field from your singleton TaskService. Concurrent requests can overwrite one another's lists, including across different users. Use request-local results instead:

```java
public List<TaskEntity> findTasksByOwner() {
    return taskRepository.findTaskByTaskOwner(authUtility());
}

public List<TaskEntity> getAllTasks() {
    return findTasksByOwner();
}
```

2. Do not expose UserEntity via task responses. The most maintainable approach is a TaskResponseDTO with only the seven task fields used by the frontend, and no taskOwner. For an immediate backend-only fix, you can annotate the task owner getter with Jackson's `@JsonIgnore`:

```java
import com.fasterxml.jackson.annotation.JsonIgnore;

@JsonIgnore
public UserEntity getTaskOwner() {
    return taskOwner;
}
```

This does not change your JPA foreign-key relationship, authenticated ownership checks, or the UI's expected fields. It prevents the task JSON from containing unnecessary owner details, including a potentially serialized password hash. Verify both list and detail responses.

The localStorage JWT design is kept for compatibility with your existing project. For production, consider secure session handling, precise CORS origins, HTTPS, validation and proper error responses.

## Build and test status

The production build succeeds and all six included tests pass (five utility tests and one mocked API contract test). A browser-dependent UI smoke test could not run in this environment because the Chromium executable was missing. Full visual and frontend integration testing with your particular Spring Boot server must be verified on your machine because the actual running backend and original project weren't provided.
