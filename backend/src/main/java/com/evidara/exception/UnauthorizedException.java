package com.evidara.exception;

public class UnauthorizedException extends EvidaraException {

    public UnauthorizedException(String message) {
        super("UNAUTHORIZED", message);
    }
}
