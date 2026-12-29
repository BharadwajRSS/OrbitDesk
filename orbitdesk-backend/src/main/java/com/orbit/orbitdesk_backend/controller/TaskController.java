package com.orbit.orbitdesk_backend.controller;


import com.orbit.orbitdesk_backend.dto.CreateTaskDTO;
import com.orbit.orbitdesk_backend.dto.UpdateTaskDTO;
import com.orbit.orbitdesk_backend.entity.TaskEntity;
import com.orbit.orbitdesk_backend.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.orbit.orbitdesk_backend.dto.TaskResponseDTO;

import java.util.ArrayList;
import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/tasks")
public class TaskController
{
    //@Autowired
    private TaskService taskService;
    public TaskController(TaskService taskService)
    {
        this.taskService = taskService;
    }


    @PostMapping("/createTask")
    public ResponseEntity<?> createTask(@Valid @RequestBody CreateTaskDTO createTaskDTO)
    {
        taskService.createTask(createTaskDTO);
        return new ResponseEntity<>("Task Created Successfully", HttpStatus.OK);
    }

    @GetMapping("/getTasks")
    public ResponseEntity<List<TaskResponseDTO>> getTasks()
    {
        List<TaskEntity> tasks = taskService.getAllTasks();
        List<TaskResponseDTO> response = new ArrayList<>();
        for(TaskEntity task : tasks)
        {
            TaskResponseDTO taskResponseDTO = new TaskResponseDTO(task);//entity-to-DTO mapping.
            response.add(taskResponseDTO);
        }
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/getTask/{id}")
    public ResponseEntity<TaskResponseDTO> getTaskById(@PathVariable("id") Long taskId)
    {
        TaskEntity task = taskService.getTaskById(taskId);
        TaskResponseDTO response = new TaskResponseDTO(task);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @DeleteMapping("/deleteTask/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable("id") Long taskId)
    {
        taskService.deleteTaskById(taskId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/updateTask/{id}")
    public ResponseEntity<TaskResponseDTO> updateTask(@Valid @RequestBody UpdateTaskDTO updateTaskDTO, @PathVariable("id") Long taskId)
    {
        TaskEntity updatedTask = taskService.updateTaskById(taskId, updateTaskDTO);
        TaskResponseDTO response = new TaskResponseDTO(updatedTask);
        return new ResponseEntity<>(response,HttpStatus.OK);
    }
}