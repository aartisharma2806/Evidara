package com.evidara;

import com.evidara.repository.SystemMetadataRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class EvidaraApplicationTests {

    @Autowired
    private SystemMetadataRepository systemMetadataRepository;

    @Test
    void contextLoadsAndRepositoryIsAvailable() {
        assertThat(systemMetadataRepository).isNotNull();
    }
}
