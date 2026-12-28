package com.orbit.orbitdesk_backend.service;

import com.orbit.orbitdesk_backend.dto.LoginRequestDTO;
import com.orbit.orbitdesk_backend.dto.RegistrationRequestDTO;
import com.orbit.orbitdesk_backend.entity.UserEntity;
import com.orbit.orbitdesk_backend.exception.EmailAlreadyExistsException;
import com.orbit.orbitdesk_backend.exception.InvalidLoginException;
import com.orbit.orbitdesk_backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService
{
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private BCryptPasswordEncoder bCryptPasswordEncoder;
    @Autowired
    private AuthenticationManager authenticationManager;
    @Autowired
    private JWTService jwtService;

    public void registerUser(RegistrationRequestDTO registrationRequestDTO)
    {
        UserEntity userEntity = new UserEntity();
        userEntity.setFullName(registrationRequestDTO.getFullName());
        if(userRepository.existsByEmail(registrationRequestDTO.getEmail()))
        {
            throw  new EmailAlreadyExistsException("Email already Registered");
        }
        userEntity.setEmail(registrationRequestDTO.getEmail());
        userEntity.setPassword(bCryptPasswordEncoder.encode(registrationRequestDTO.getPassword()));
        userRepository.save(userEntity);
    }

    public String loginUser(LoginRequestDTO loginRequestDTO)
    {
        try
        {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequestDTO.getEmail(),
                            loginRequestDTO.getPassword()));
             if (authentication.isAuthenticated())
                return jwtService.generateToken(loginRequestDTO.getEmail());
            throw new InvalidLoginException("Invalid email or password");
        }
        catch (AuthenticationException exception)
        {
            /*authenticate() method will thrown BadCredentialsException which is child/subclass of Authenticaiton
            Exception so that AuthenticationException is handled by catch block here which is throwing
            InvalidLoginException
             */
            throw new InvalidLoginException("Login failed check either username or password is correct");
        }

    }
}
