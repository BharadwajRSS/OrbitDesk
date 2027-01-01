package com.orbit.orbitdesk_backend.exception;


import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.validation.FieldError;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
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
         //Nonexistent task ID
         Map<String, String> response = new HashMap<>();
         response.put("message",taskNotFoundException.getMessage());
         return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
     }

     @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleInvalidRequestBody(
            HttpMessageNotReadableException httpMessageNotReadableException)
     {
         //For unknown JSON field
         Map<String, String> response = new HashMap<>();
         response.put("message", "Invalid request body");
         return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
     }

     @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleTypeMismatch(
             MethodArgumentTypeMismatchException methodArgumentTypeMismatchException)
     {
         ///getTask/abc (type mismatch)
         Map<String, String> response = new HashMap<>();
         response.put("message", "Invalid value for parameter: "+methodArgumentTypeMismatchException.getName());
         //getName() would say what is the error.if you pass text instead of id it will give id like that
         return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
     }

     @ExceptionHandler(MethodArgumentNotValidException.class)
     public ResponseEntity<Map<String, String>> handleValidationFailure(
             MethodArgumentNotValidException methodArgumentNotValidException)
     {
         Map<String, String> response = new HashMap<>();
         /*for(FieldError fieldError : methodArgumentNotValidException.getBindingResult().getFieldErrors())
         {*/
             //BindingResult = It is a Spring object that holds information about data binding and validation results.
             //FieldError - It represents an individual error associated with a particular field.


             /*
              * +------------------------------------------+
              * |        List of FieldError Objects        |
              * +------------------------------------------+
              * | Object 1                                 |
              * |                                          |
              * | field          : taskName                |
              * | rejectedValue  : ""                      |
              * | defaultMessage : must not be blank       |
              * +------------------------------------------+
              * | Object 2                                 |
              * |                                          |
              * | field          : taskPriority            |
              * | rejectedValue  : null                    |
              * | defaultMessage : must not be null        |
              * +------------------------------------------+
              *
              * getBindingResult() retrieves the validation results.
              * getFieldErrors() returns the list of FieldError objects.
              *
              * The for-each loop iterates through these objects
              * and stores the field names and their corresponding
              * error messages in the HashMap.
              */

            /* response.put(fieldError.getField(),fieldError.getDefaultMessage());*/


             //getfield() - taskname , getDefaultMessage() - must not be null or must not be blank etc..


             BindingResult bindingResult = methodArgumentNotValidException.getBindingResult();
             List<FieldError> fieldErrorList = bindingResult.getFieldErrors();
             for(FieldError error : fieldErrorList)
             {
                 response.put(error.getField(), error.getDefaultMessage());
             }
         return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
     }

   /* Simple rule to remember:
        - Deserialization fails → HttpMessageNotReadableException.
        - Deserialization succeeds but @Valid fails → MethodArgumentNotValidException.
        - Path or query parameter type conversion fails → MethodArgumentTypeMismatchException.*/
}
