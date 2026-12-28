package com.orbit.orbitdesk_backend.exception;

public class EmailAlreadyExistsException extends RuntimeException
{
    public EmailAlreadyExistsException(String message)
    {
        super(message);
    }
    /* in the service method we passed a messaege as parameter so here we need to accept that in construcor.
    The reason why we called super(message) instead of this.message = message because its parent RuntimeException
    class has the ability to print the message. if you use this.message then u have to print by urself.
    In global exception handler class when it goes to this particular handler it needs getMessage() which is of
    RuntimeException class. If you dont use super() you would need to call your own message printing method in
    the handler
     */
}