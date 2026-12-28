package com.orbit.orbitdesk_backend.controller;


import com.orbit.orbitdesk_backend.dto.CreateTaskDTO;
import com.orbit.orbitdesk_backend.dto.UpdateTaskDTO;
import com.orbit.orbitdesk_backend.entity.TaskEntity;
import com.orbit.orbitdesk_backend.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequestMapping("/tasks")
public class TaskController
{
    @Autowired
    private TaskService taskService;

    @PostMapping("/createTask")
    public ResponseEntity<?> createTask(@Valid @RequestBody CreateTaskDTO createTaskDTO)
    {
        taskService.createTask(createTaskDTO);
        return new ResponseEntity<>("Task Created Successfully", HttpStatus.OK);
    }

    @GetMapping("/getTasks")
    public ResponseEntity<List<TaskEntity>> getTasks()
    {
        return new ResponseEntity<>(taskService.getAllTasks(), HttpStatus.OK);
    }

    @GetMapping("/getTask/{id}")
    public ResponseEntity<?> getTaskById(@PathVariable("id") Long taskId)
    {
        TaskEntity task = taskService.getTaskById(taskId);
        if(task == null)
            return new ResponseEntity<>("No task available with this ID", HttpStatus.OK);
       return new ResponseEntity<>(task, HttpStatus.OK);
    }

    @DeleteMapping("/deleteTask/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable("id") Long taskId)
    {
        taskService.deleteTaskById(taskId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/updateTask/{id}")
    public ResponseEntity<?> updateTask(@Valid @RequestBody UpdateTaskDTO updateTaskDTO, @PathVariable("id") Long taskId)
    {
        TaskEntity updatedTask = taskService.updateTaskById(taskId, updateTaskDTO);
        return new ResponseEntity<>(updatedTask,HttpStatus.OK);
    }

}