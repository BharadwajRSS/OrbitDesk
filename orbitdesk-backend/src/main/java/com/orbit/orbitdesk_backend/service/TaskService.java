package com.orbit.orbitdesk_backend.service;

import com.orbit.orbitdesk_backend.dto.CreateTaskDTO;
import com.orbit.orbitdesk_backend.dto.UpdateTaskDTO;
import com.orbit.orbitdesk_backend.entity.TaskEntity;
import com.orbit.orbitdesk_backend.entity.UserEntity;
import com.orbit.orbitdesk_backend.exception.TaskNotFoundException;
import com.orbit.orbitdesk_backend.repository.TaskRepository;
import com.orbit.orbitdesk_backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TaskService
{
   // @Autowired
    private final TaskRepository taskRepository;
   // @Autowired
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository)
    {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    private UserEntity authUtility()
    {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if(authentication == null)
        {
            throw  new RuntimeException("User is not Authenticated");
        }
        String email = authentication.getName();
        UserEntity user = userRepository.findByEmail(email).
                orElseThrow(() -> new RuntimeException("User Not Found"));

        return user;
    }

    public List<TaskEntity> findTasksByOwner()
    {
        return taskRepository.findTaskByTaskOwner(authUtility());
    }

    public void createTask(CreateTaskDTO createTaskDTO)
    {
        TaskEntity taskEntity = new TaskEntity();
        taskEntity.setTaskName(createTaskDTO.getTaskName());
        taskEntity.setTaskDescription(createTaskDTO.getTaskDescription());
        taskEntity.setTaskStatus(TaskEntity.TaskStatus.PENDING);
        taskEntity.setTaskPriority(createTaskDTO.getTaskPriority());
        taskEntity.setTaskDueDate(createTaskDTO.getTaskDueDate());
        taskEntity.setTaskOwner(authUtility());

        taskRepository.save(taskEntity);
    }

    public List<TaskEntity> getAllTasks()
    {
        return findTasksByOwner();
    }

    public TaskEntity getTaskById(Long taskId)
    {
        TaskEntity task = taskRepository.findByTaskIdAndTaskOwner(taskId, authUtility()).
                orElseThrow(()->new TaskNotFoundException("Task not found"));
        return task;
    }

    public void deleteTaskById(Long taskId)
    {
        TaskEntity task = taskRepository.findByTaskIdAndTaskOwner(taskId, authUtility()).
                orElseThrow(()->new TaskNotFoundException("Task not found"));

        taskRepository.delete(task);
    }

    public TaskEntity updateTaskById(Long taskId, @Valid UpdateTaskDTO updateTaskDTO)
    {
        TaskEntity task = taskRepository.findByTaskIdAndTaskOwner(taskId, authUtility()).
                orElseThrow(()->new TaskNotFoundException("Task not found"));

        task.setTaskName(updateTaskDTO.getTaskName());
        task.setTaskDescription(updateTaskDTO.getTaskDescription());
        task.setTaskStatus(updateTaskDTO.getTaskStatus());
        task.setTaskPriority(updateTaskDTO.getTaskPriority());
        task.setTaskDueDate(updateTaskDTO.getTaskDueDate());

        return taskRepository.save(task);
    }
}