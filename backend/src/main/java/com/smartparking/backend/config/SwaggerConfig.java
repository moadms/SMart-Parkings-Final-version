package com.smartparking.backend.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Smart Parking System API")
                        .version("1.0")
                        .description("Documentation complète de l'API REST pour l'application Smart Parking System.")
                        .contact(new Contact().name("Équipe de Développement").email("contact@smartparking.com"))
                );
    }
}
