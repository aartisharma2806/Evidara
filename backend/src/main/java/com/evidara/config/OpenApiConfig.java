package com.evidara.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI specification metadata for the Evidara Java backend.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI evidaraOpenApi(AppProperties appProperties) {
        return new OpenAPI()
                .info(new Info()
                        .title(appProperties.name())
                        .version(appProperties.version())
                        .description(appProperties.description()));
    }
}
