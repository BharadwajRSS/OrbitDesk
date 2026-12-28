package com.orbit.orbitdesk_backend.controller;

import com.orbit.orbitdesk_backend.dto.LoginRequestDTO;
import com.orbit.orbitdesk_backend.dto.RegistrationRequestDTO;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.orbit.orbitdesk_backend.service.AuthService;

@RestController
@CrossOrigin
@RequestMapping("/auth")
public class AuthController
{
    @Autowired
    private AuthService authService;


    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegistrationRequestDTO registrationRequestDTO)
   /*@Valid is used to verify/validate the conditions that were decided in the DTO class.
   Like we have given password length @Notblank etc. @Valid will validate the request if all the mentioned
   conditions are satisfying
    */
    {
        authService.registerUser(registrationRequestDTO);
        return new ResponseEntity<>("User has been registered successfully", HttpStatus.OK);
    }

    @PostMapping("/login")
    public ResponseEntity<String> loginUser(@Valid @RequestBody LoginRequestDTO loginRequestDTO)
    {
        String token = authService.loginUser(loginRequestDTO);
        return new ResponseEntity<>(token, HttpStatus.OK);
    }
}