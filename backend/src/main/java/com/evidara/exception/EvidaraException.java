package com.evidara.exception;

public class EvidaraException extends RuntimeException {

    private final String errorCode;

    public EvidaraException(String errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    public EvidaraException(String errorCode, String message, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }

    public String getErrorCode() {
        return errorCode;
    }
}
