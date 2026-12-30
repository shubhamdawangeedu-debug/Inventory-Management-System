package com.example.InverntoryManagement.controller;

import com.example.InverntoryManagement.dto.ApiError;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.security.core.AuthenticationException;
import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Incorrect username or password
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiError> handleBadCredentials(
            BadCredentialsException ex) {

        return buildResponse(
                "Invalid username or password",
                HttpStatus.UNAUTHORIZED
        );
    }

    // Account is disabled
    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<ApiError> handleDisabled(
            DisabledException ex) {

        return buildResponse(
                "Your account is disabled",
                HttpStatus.FORBIDDEN
        );
    }

    // Account is locked
    @ExceptionHandler(LockedException.class)
    public ResponseEntity<ApiError> handleLocked(
            LockedException ex) {

        return buildResponse(
                "Your account is locked",
                HttpStatus.FORBIDDEN
        );
    }

    // Other authentication errors
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiError> handleAuthentication(
            AuthenticationException ex) {

        return buildResponse(
                "Authentication failed",
                HttpStatus.UNAUTHORIZED
        );
    }

    // Invalid request body
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(
            MethodArgumentNotValidException ex) {

        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> error.getDefaultMessage())
                .findFirst()
                .orElse("Invalid request");

        return buildResponse(message, HttpStatus.BAD_REQUEST);
    }

    private ResponseEntity<ApiError> buildResponse(
            String message, HttpStatus status) {

        ApiError error = new ApiError(
                message,
                status.value(),
                LocalDateTime.now()
        );

        return ResponseEntity.status(status).body(error);
    }
}
