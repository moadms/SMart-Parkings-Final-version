package com.smartparking.backend.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowCredentials(true);
        configuration.addAllowedOrigin("http://localhost:3000");
        configuration.addAllowedOrigin("http://127.0.0.1:3000");
        configuration.addAllowedHeader("*");
        configuration.addAllowedMethod("*");
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        // 1. Routes Publiques
                        .requestMatchers(
                                "/api/auth/**",
                                "/v3/api-docs/**",
                                "/v3/api-docs.yaml",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/soap/**",
                                "/api/test/**",
                                "/api/parkings/**",
                                "/api/admin-parkings/**",
                                "/api/super-admin/**",
                                "/api/images/**",
                                "/api/images-plan/**",
                                "/api/plans/**",
                                "/api/iot/**",
                                "/api/synchronisation/**",
                                "/images/**",
                                "/images/parkings/**"
                        ).permitAll()

                        // 2. SUPER_ADMIN Exclusif
                        .requestMatchers("/api/super-admin/**", "/api/test-data/**").hasRole("SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/parkings/**").hasRole("SUPER_ADMIN")

                        // 3. ADMIN_PARKING & SUPER_ADMIN
                        .requestMatchers(HttpMethod.POST, "/api/parkings/**", "/api/places/**", "/api/tarifs/**", "/api/plans/**", "/api/images/**", "/api/images-plan/**").hasAnyRole("ADMIN_PARKING", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/parkings/**", "/api/places/**", "/api/tarifs/**", "/api/plans/**", "/api/images/**", "/api/images-plan/**").hasAnyRole("ADMIN_PARKING", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/places/**", "/api/tarifs/**", "/api/plans/**", "/api/images/**", "/api/images-plan/**").hasAnyRole("ADMIN_PARKING", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/paiements/revenu/parking/**", "/api/reservations/parking/**").hasAnyRole("ADMIN_PARKING", "SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/paiements/*/valider").hasAnyRole("ADMIN_PARKING", "SUPER_ADMIN")

                        // 4. CONDUCTEUR
                        .requestMatchers(HttpMethod.POST, "/api/vehicules/**").hasRole("CONDUCTEUR")
                        .requestMatchers(HttpMethod.PUT, "/api/vehicules/**").hasRole("CONDUCTEUR")
                        .requestMatchers(HttpMethod.DELETE, "/api/vehicules/**").hasRole("CONDUCTEUR")
                        .requestMatchers(HttpMethod.GET, "/api/vehicules/conducteur/**", "/api/reservations/conducteur/**").hasRole("CONDUCTEUR")

                        // 5. Reste (Lecture/Créations basiques) nécessite juste d'être connecté
                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}