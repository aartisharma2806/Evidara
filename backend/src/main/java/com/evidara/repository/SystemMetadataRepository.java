package com.evidara.repository;

import com.evidara.entity.SystemMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SystemMetadataRepository extends JpaRepository<SystemMetadata, Long> {

    Optional<SystemMetadata> findByMetaKey(String metaKey);
}
