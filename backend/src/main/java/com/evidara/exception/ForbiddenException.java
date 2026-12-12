package com.evidara.exception;

public class ForbiddenException extends EvidaraException {

    public ForbiddenException(String code, String message) {
        super(code, message);
    }

    public ForbiddenException(String message) {
        super("FORBIDDEN", message);
    }
}
