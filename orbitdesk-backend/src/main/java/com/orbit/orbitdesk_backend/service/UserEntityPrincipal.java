package com.orbit.orbitdesk_backend.service;

import com.orbit.orbitdesk_backend.entity.UserEntity;
import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

public class UserEntityPrincipal implements UserDetails
{
    private final UserEntity userName;
    public UserEntityPrincipal(UserEntity userName)
    {
        this.userName = userName;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities()
    {
        return Collections.singleton(new SimpleGrantedAuthority("USER"));
    }

    @Override
    public @Nullable String getPassword()
    {
        return userName.getPassword();
    }

    @Override
    public String getUsername()
    {
        return userName.getEmail();
    }
}
