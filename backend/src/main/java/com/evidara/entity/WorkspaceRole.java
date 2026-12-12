package com.evidara.entity;

public enum WorkspaceRole {
    OWNER,
    ADMIN,
    MEMBER;

    public boolean canManageWorkspace() {
        return this == OWNER || this == ADMIN;
    }
}
