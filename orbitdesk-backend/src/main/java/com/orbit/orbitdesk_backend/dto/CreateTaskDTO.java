package com.orbit.orbitdesk_backend.dto;

import com.orbit.orbitdesk_backend.entity.TaskEntity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class CreateTaskDTO
{
    @NotBlank
    private String taskName;
    @NotBlank
    private String taskDescription;
    @NotNull
    private TaskEntity.TaskPriority taskPriority;
    private LocalDateTime taskDueDate;

    public String getTaskName() {
        return taskName;
    }

    public void setTaskName(String taskName) {
        this.taskName = taskName;
    }

    public String getTaskDescription() {
        return taskDescription;
    }

    public void setTaskDescription(String taskDescription) {
        this.taskDescription = taskDescription;
    }

    public TaskEntity.TaskPriority getTaskPriority() {
        return taskPriority;
    }

    public void setTaskPriority(TaskEntity.TaskPriority taskPriority) {
        this.taskPriority = taskPriority;
    }

    public LocalDateTime getTaskDueDate() {
        return taskDueDate;
    }

    public void setTaskDueDate(LocalDateTime taskDueDate) {
        this.taskDueDate = taskDueDate;
    }
}