package com.desktech.ricohmonitor.controller;

import com.desktech.ricohmonitor.dto.AuthRequest;
import com.desktech.ricohmonitor.dto.AuthResponse;
import com.desktech.ricohmonitor.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Contrôleur d'authentification.
 * POST /api/auth/login   — retourne un token JWT
 * POST /api/auth/register — crée un utilisateur (ADMIN seulement)
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/login
     * Body : { "username": "admin", "password": "Admin@2025!" }
     * Retourne : { "token": "eyJ...", "username": "admin", "role": "ADMIN" }
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    /**
     * POST /api/auth/register (ADMIN seulement)
     * Body : { "username": "user1", "email": "u@d.com", "password": "...", "role": "VIEWER" }
     */
    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AuthResponse> register(@RequestBody Map<String, String> body) {
        AuthResponse response = authService.register(
            body.get("username"),
            body.get("email"),
            body.get("password"),
            body.get("role")
        );
        return ResponseEntity.ok(response);
    }
}
