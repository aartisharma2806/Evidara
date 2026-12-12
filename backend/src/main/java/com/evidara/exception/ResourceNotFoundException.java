package com.evidara.exception;

public class ResourceNotFoundException extends EvidaraException {

    public ResourceNotFoundException(String message) {
        super("RESOURCE_NOT_FOUND", message);
    }
}
