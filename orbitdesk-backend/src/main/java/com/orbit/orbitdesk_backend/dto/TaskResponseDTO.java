package com.orbit.orbitdesk_backend.dto;

import com.orbit.orbitdesk_backend.entity.TaskEntity;
import com.orbit.orbitdesk_backend.entity.UserEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class TaskResponseDTO
{
    private final Long taskId;
    private final String taskName;
    private final String taskDescription;
    private final TaskEntity.TaskStatus taskStatus;
    private final TaskEntity.TaskPriority taskPriority;
    private final LocalDateTime taskDueDate;
    private final LocalDateTime taskCreateTime;

    //We pass the existing TaskEntity object to the constructor, and the constructor copies only the fields we want to expose.
    // Entity to DTO Mapping
    public TaskResponseDTO(TaskEntity taskEntity)
    {
        taskId = taskEntity.getTaskId();
        taskName = taskEntity.getTaskName();
        taskDescription = taskEntity.getTaskDescription();
        taskStatus = taskEntity.getTaskStatus();
        taskPriority = taskEntity.getTaskPriority();
        taskDueDate = taskEntity.getTaskDueDate();
        taskCreateTime = taskEntity.getTaskCreateTime();
    }

    public Long getTaskId() {
        return taskId;
    }

    public String getTaskName() {
        return taskName;
    }

    public String getTaskDescription() {
        return taskDescription;
    }

    public TaskEntity.TaskStatus getTaskStatus() {
        return taskStatus;
    }

    public TaskEntity.TaskPriority getTaskPriority() {
        return taskPriority;
    }

    public LocalDateTime getTaskDueDate() {
        return taskDueDate;
    }

    public LocalDateTime getTaskCreateTime() {
        return taskCreateTime;
    }
}
