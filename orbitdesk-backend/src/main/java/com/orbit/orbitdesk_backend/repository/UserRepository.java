package com.orbit.orbitdesk_backend.repository;

import com.orbit.orbitdesk_backend.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long>
{
    boolean existsByEmail(String email);
    Optional<UserEntity> findByEmail(String email);

    /*a user might not exist with the supplied email.
    Optional allows us to represent the possibility of no result without returning null.
     If your user isnot UserEntity then it can return null if email doesn't exist*/
}
