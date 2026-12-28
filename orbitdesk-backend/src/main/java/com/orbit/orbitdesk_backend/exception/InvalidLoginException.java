package com.orbit.orbitdesk_backend.exception;

public class InvalidLoginException extends RuntimeException
{
     public InvalidLoginException(String message)
     {
         super(message);
     }
}