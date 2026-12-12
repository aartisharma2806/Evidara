package com.evidara.health;

import com.evidara.dto.DatabaseHealthDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.Statement;

/**
 * Verifies live relational database connectivity using a lightweight query.
 */
@Component
public class DatabaseConnectivityChecker {

    private static final Logger log = LoggerFactory.getLogger(DatabaseConnectivityChecker.class);

    private final DataSource dataSource;

    public DatabaseConnectivityChecker(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public DatabaseHealthDto check() {
        long startNanos = System.nanoTime();
        try (Connection connection = dataSource.getConnection();
             Statement statement = connection.createStatement()) {
            statement.execute("SELECT 1");
            DatabaseMetaData metaData = connection.getMetaData();
            long elapsedMs = (System.nanoTime() - startNanos) / 1_000_000;
            String catalog = connection.getCatalog();
            String product = metaData.getDatabaseProductName() + " " + metaData.getDatabaseProductVersion();

            return new DatabaseHealthDto(
                    "UP",
                    catalog != null ? catalog : "configured",
                    product,
                    elapsedMs,
                    null
            );
        } catch (Exception ex) {
            long elapsedMs = (System.nanoTime() - startNanos) / 1_000_000;
            log.warn("Database connectivity check failed: {}", ex.getMessage());
            return new DatabaseHealthDto(
                    "DOWN",
                    "configured",
                    null,
                    elapsedMs,
                    "Database connectivity check failed"
            );
        }
    }
}
