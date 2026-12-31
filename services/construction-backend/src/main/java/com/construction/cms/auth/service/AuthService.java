package com.construction.cms.auth.service;

import com.construction.cms.auth.dto.request.LoginRequest;
import com.construction.cms.auth.dto.request.RefreshTokenRequest;
import com.construction.cms.auth.dto.response.AuthResponse;
import com.construction.cms.auth.dto.response.UserMeResponse;
import com.construction.cms.auth.entity.RefreshToken;
import com.construction.cms.auth.entity.User;
import com.construction.cms.auth.repository.RefreshTokenRepository;
import com.construction.cms.auth.repository.UserRepository;
import com.construction.cms.common.exception.ApiException;
import com.construction.cms.common.security.JwtService;
import com.construction.cms.common.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        user.setLastLoginAt(Instant.now());

        String accessToken = jwtService.generateAccessToken(principal);
        String rawRefreshToken = issueRefreshToken(user.getId());

        return new AuthResponse(
                accessToken,
                rawRefreshToken,
                "Bearer",
                jwtService.getAccessTokenExpirationMs(),
                toUserMe(principal)
        );
    }

    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String hash = sha256(request.refreshToken());
        RefreshToken existing = refreshTokenRepository.findByTokenHashAndRevokedFalse(hash)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (existing.getExpiresAt().isBefore(Instant.now())) {
            existing.setRevoked(true);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token expired");
        }

        // Rotate refresh token
        existing.setRevoked(true);

        User user = userRepository.findById(existing.getUserId())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "User account is deactivated");
        }

        UserPrincipal principal = new UserPrincipal(user);
        String newAccessToken = jwtService.generateAccessToken(principal);
        String newRawRefreshToken = issueRefreshToken(user.getId());

        return new AuthResponse(
                newAccessToken,
                newRawRefreshToken,
                "Bearer",
                jwtService.getAccessTokenExpirationMs(),
                toUserMe(principal)
        );
    }

    @Transactional
    public void logout(RefreshTokenRequest request) {
        String hash = sha256(request.refreshToken());
        refreshTokenRepository.findByTokenHashAndRevokedFalse(hash)
                .ifPresent(token -> token.setRevoked(true));
    }

    public UserMeResponse toUserMe(UserPrincipal principal) {
        return new UserMeResponse(
                principal.getUserId(),
                principal.getCompanyId(),
                principal.getEmail(),
                principal.getFullName(),
                principal.getRoleCodes(),
                principal.getPermissionCodes()
        );
    }

    private String issueRefreshToken(UUID userId) {
        String rawToken = UUID.randomUUID() + "." + UUID.randomUUID();
        RefreshToken entity = new RefreshToken();
        entity.setUserId(userId);
        entity.setTokenHash(sha256(rawToken));
        entity.setExpiresAt(Instant.now().plusMillis(jwtService.getRefreshTokenExpirationMs()));
        refreshTokenRepository.save(entity);
        return rawToken;
    }

    private String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] encoded = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(encoded);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
