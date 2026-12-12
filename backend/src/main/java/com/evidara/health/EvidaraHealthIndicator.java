package com.evidara.health;

import com.evidara.dto.DatabaseHealthDto;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.stereotype.Component;

/**
 * Contributes Evidara database readiness to Spring Boot Actuator {@code /actuator/health}.
 */
@Component("evidaraDatabase")
public class EvidaraHealthIndicator implements HealthIndicator {

    private final DatabaseConnectivityChecker connectivityChecker;

    public EvidaraHealthIndicator(DatabaseConnectivityChecker connectivityChecker) {
        this.connectivityChecker = connectivityChecker;
    }

    @Override
    public Health health() {
        DatabaseHealthDto db = connectivityChecker.check();
        Health.Builder builder = "UP".equalsIgnoreCase(db.status())
                ? Health.up()
                : Health.down();

        builder.withDetail("database", db.database())
                .withDetail("responseTimeMs", db.responseTimeMs());

        if (db.product() != null) {
            builder.withDetail("product", db.product());
        }
        if (db.error() != null) {
            builder.withDetail("error", db.error());
        }
        return builder.build();
    }
}
