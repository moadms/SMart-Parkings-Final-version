package com.smartparking.backend.config;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;

/**
 * Configuration Hibernate optimisée pour XAMPP
 * Performance et monitoring améliorés
 */
@Configuration
@EnableJpaRepositories(basePackages = "com.smartparking.backend.repository")
@EnableTransactionManagement
@EnableJpaAuditing
@EnableCaching
public class HibernateConfig {

    /**
     * Configuration des statistiques Hibernate pour le monitoring
     */
    @Bean
    public Statistics hibernateStatistics(EntityManagerFactory entityManagerFactory) {
        SessionFactory sessionFactory = entityManagerFactory.unwrap(SessionFactory.class);
        Statistics statistics = sessionFactory.getStatistics();
        statistics.setStatisticsEnabled(true);
        return statistics;
    }
}
