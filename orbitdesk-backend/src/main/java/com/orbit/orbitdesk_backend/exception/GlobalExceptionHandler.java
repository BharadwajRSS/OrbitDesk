package com.orbit.orbitdesk_backend.exception;


import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler
{
     @ExceptionHandler(EmailAlreadyExistsException.class)
     public ResponseEntity<Map<String, String>> handleEmailAlreadyExists(
             EmailAlreadyExistsException emailAlreadyExistsException)
     {
        Map<String, String> response = new HashMap<>();
        response.put("message", emailAlreadyExistsException.getMessage());
        /* The getMessage() is from RuntimeException class which was inherited by our custom exception class
        and in construcor we passed super(message). So that message went to parent class and then we used its
        method. If you haven't done super() and done this.message = message there then u might have to write
        your own message getting method and it needs to be called here because in RuntimeException the message
        is never passed so if u call getMessage() you will not see expected result.
         */
        return new ResponseEntity<>(response,HttpStatus.CONFLICT);
     }

     @ExceptionHandler(InvalidLoginException.class)
     public ResponseEntity<Map<String, String>> handleLoginFailure(InvalidLoginException loginException)
     {
         Map<String, String> response = new HashMap<>();
         response.put("message", loginException.getMessage());

         return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
     }

     @ExceptionHandler(TaskNotFoundException.class)
     public ResponseEntity<Map<String, String>> handleTaskNotFound(TaskNotFoundException taskNotFoundException)
     {
         Map<String, String> response = new HashMap<>();
         response.put("message",taskNotFoundException.getMessage());
         return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
     }

     @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleInvalidRequestBody(
            HttpMessageNotReadableException httpMessageNotReadableException)
     {
         Map<String, String> response = new HashMap<>();
         response.put("message", "Invalid request body");
         return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
     }
}
