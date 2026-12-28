package com.orbit.orbitdesk_backend.repository;

import com.orbit.orbitdesk_backend.entity.TaskEntity;
import com.orbit.orbitdesk_backend.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.scheduling.config.Task;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<TaskEntity, Long>
{
    public List<TaskEntity> findTaskByTaskOwner(UserEntity taskOwner);
    Optional<TaskEntity> findByTaskIdAndTaskOwner(Long taskId, UserEntity taskOwner);
}
