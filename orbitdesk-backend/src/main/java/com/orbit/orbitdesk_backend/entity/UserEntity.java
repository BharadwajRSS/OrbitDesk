package com.orbit.orbitdesk_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class UserEntity
{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    @NotBlank
    private String fullName;
    @Column(nullable = false, unique = true, length = 255)
    @NotBlank
    @Email
    private String email;
    @Column(nullable = false, length = 255)
    @NotBlank
    private String password;

    @Column(nullable = false, updatable = false)
    //updatable prevents hibernate from including this field in normal SQL Update statements
    private LocalDateTime createdAt;
    @PrePersist
    public void onCreate()
    {
        this.createdAt = LocalDateTime.now();
    }


    public UserEntity()
    {
        //JPA need this constructor
    }

    public UserEntity(Long id, String fullName, String email, String password, LocalDateTime createdAt)
    {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.createdAt = createdAt;
    }

    public void setFullName(String fullName)
    {
        this.fullName = fullName;
    }

    public void setEmail(String email)
    {
        this.email = email;
    }

    public void setPassword(String password)
    {
        this.password = password;
    }

    public Long getId()
    {
        return id;
    }

    public String getFullName()
    {
        return fullName;
    }

    public String getEmail()
    {
        return email;
    }

    public String getPassword()
    {
        return password;
    }

    public LocalDateTime getCreatedAt()
    {
        return createdAt;
    }

    @Override
    public String toString()
    {
        return "UserEntity{" +
                "id=" + id +
                ", fullName='" + fullName + '\'' +
                ", email='" + email + '\'' +
                ", createdAt=" + createdAt +
                '}';
    }
}
