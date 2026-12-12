package com.evidara.health;

import com.evidara.dto.DatabaseHealthDto;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class DatabaseConnectivityCheckerTest {

    @Autowired
    private DatabaseConnectivityChecker checker;

    @Test
    void checkReturnsUpForConfiguredDatasource() {
        DatabaseHealthDto result = checker.check();

        assertThat(result.status()).isEqualTo("UP");
        assertThat(result.error()).isNull();
        assertThat(result.product()).isNotBlank();
    }
}
