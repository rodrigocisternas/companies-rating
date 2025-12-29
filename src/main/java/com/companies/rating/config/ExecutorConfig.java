package com.companies.rating.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Configuration
public class ExecutorConfig {

    @Bean(name = "migrationExecutor", destroyMethod = "shutdown")
    public ExecutorService migrationExecutor() {
        return Executors.newVirtualThreadPerTaskExecutor();

    }
}
