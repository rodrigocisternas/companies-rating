package com.companies.rating.config;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.License;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@ConditionalOnProperty(name = "springdoc.enabled", havingValue = "true", matchIfMissing = true)
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Companies Rating API")
                        .version("1.0.0")
                        .description("API para gestionar empresas y valoraciones. Documentación generada con OpenAPI/Swagger UI.")
                        .contact(new Contact().name("Companies Rating Maintainers").email("noreply@example.com"))
                        .license(new License().name("Apache 2.0").url("http://springdoc.org"))
                )
                .externalDocs(new ExternalDocumentation().description("Project README").url("https://example.com"));
    }
}
