package com.encryption.exception;

/**
 * Thrown when a Supabase-backed operation targets a user that does not exist.
 */
public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException(String message) {
        super(message);
    }
}
