package com.construction.cms.common.security;

import com.construction.cms.auth.entity.User;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    @Test
    void generatesAndValidatesAccessToken() {
        JwtService jwtService = new JwtService(
                "test-only-256-bit-secret-key-for-construction-cms-unit-tests-2026",
                900_000L,
                604_800_000L
        );

        User user = new User();
        user.setId(UUID.fromString("00000000-0000-0000-0000-000000000099"));
        user.setCompanyId(UUID.fromString("00000000-0000-0000-0000-000000000001"));
        user.setEmail("engineer@construction.local");
        user.setFullName("Site Engineer");
        user.setPasswordHash("hashed");

        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateAccessToken(principal);

        assertThat(jwtService.isTokenValid(token)).isTrue();
        assertThat(jwtService.extractEmail(token)).isEqualTo("engineer@construction.local");
        assertThat(jwtService.extractCompanyId(token))
                .isEqualTo(UUID.fromString("00000000-0000-0000-0000-000000000001"));
    }
}
