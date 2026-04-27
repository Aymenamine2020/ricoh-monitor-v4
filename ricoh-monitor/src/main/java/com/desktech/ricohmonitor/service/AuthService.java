package com.desktech.ricohmonitor.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.desktech.ricohmonitor.dto.AuthRequest;
import com.desktech.ricohmonitor.dto.AuthResponse;
import com.desktech.ricohmonitor.entity.User;
import com.desktech.ricohmonitor.repository.UserRepository;
import com.desktech.ricohmonitor.security.JwtService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Service d'authentification.
 * Gère le login et la création du premier compte admin.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;

    /**
     * Authentifie un utilisateur et retourne un token JWT.
     */
    public AuthResponse login(AuthRequest request) {
        log.info("Tentative de connexion pour l'utilisateur : {}", request.getUsername());

        // Spring Security vérifie le username et password
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getUsername(),
                request.getPassword()
            )
        );

        // Charger les détails de l'utilisateur
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());

        // Récupérer le rôle depuis la base
        User user = userRepository.findByUsername(request.getUsername())
            .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        // Générer le token JWT
        String token = jwtService.generateToken(userDetails);

        log.info("Connexion réussie pour : {}", request.getUsername());

        return AuthResponse.builder()
            .token(token)
            .username(user.getUsername())
            .role(user.getRole())
            .message("Connexion réussie")
            .build();
    }

    /**
     * Crée le premier compte administrateur (appelé au démarrage si aucun user).
     */
    public void createDefaultAdminIfNotExists() {
        java.util.Optional<User> existing = userRepository.findByUsername("admin");
        if (existing.isEmpty()) {
            User admin = User.builder()
                .username("admin")
                .email("admin@desktech.local")
                .password(passwordEncoder.encode("Admin@2025!"))
                .role("ADMIN")
                .build();
            userRepository.save(admin);
            log.info("Compte admin par défaut créé — username: admin / password: Admin@2025!");
        } else {
            User admin = existing.get();
            admin.setPassword(passwordEncoder.encode("Admin@2025!"));
            userRepository.save(admin);
            log.info("Mot de passe admin réinitialisé avec succès — username: admin / password: Admin@2025!");
        }
    }

    /**
     * Enregistre un nouvel utilisateur (réservé aux ADMIN).
     */
    public AuthResponse register(String username, String email, String password, String role) {
        if (userRepository.existsByUsername(username)) {
            throw new RuntimeException("Ce nom d'utilisateur existe déjà");
        }
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Cet email existe déjà");
        }

        User user = User.builder()
            .username(username)
            .email(email)
            .password(passwordEncoder.encode(password))
            .role(role != null ? role : "VIEWER")
            .build();

        userRepository.save(user);
        log.info("Nouvel utilisateur créé : {}", username);

        UserDetails userDetails = userDetailsService.loadUserByUsername(username);
        String token = jwtService.generateToken(userDetails);

        return AuthResponse.builder()
            .token(token)
            .username(username)
            .role(user.getRole())
            .message("Utilisateur créé avec succès")
            .build();
    }
}
