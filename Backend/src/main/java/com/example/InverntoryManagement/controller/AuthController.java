package com.example.InverntoryManagement.controller;

import com.example.InverntoryManagement.dto.ChangePasswordRequest;
import com.example.InverntoryManagement.dto.LoginRequest;
import com.example.InverntoryManagement.dto.LoginResponse;
import com.example.InverntoryManagement.dto.RegisterRequest;
import com.example.InverntoryManagement.entity.User;
import com.example.InverntoryManagement.repository.UserRespostory;
import com.example.InverntoryManagement.serivice.JwtBlacklistService;
import com.example.InverntoryManagement.serivice.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final JwtBlacklistService jwtBlacklistService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final UserRespostory userRespostory;

    public AuthController(AuthenticationManager authenticationManager, JwtService jwtService, PasswordEncoder passwordEncoder, UserRespostory userRespostory, JwtBlacklistService jwtBlacklistService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.userRespostory = userRespostory;
        this.jwtBlacklistService = jwtBlacklistService;
    }

    @PostMapping("/login")
    public ResponseEntity<String> login(
            @Valid @RequestBody LoginRequest loginRequest) {

        System.out.println("Login Request: " + loginRequest);

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                loginRequest.getUsername(),
                                loginRequest.getPassword()
                        )
                );

        String token = jwtService.generateToken(authentication);

        ResponseCookie cookie = ResponseCookie.from("jwt", token)
                .httpOnly(true)
                .secure(false) // Local HTTP development only
                .path("/")
                .sameSite("Lax")
                .maxAge(Duration.ofMinutes(15))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body("Login successful");
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest request) {

        User user = new User();

        user.setUsername(request.getUsername());

        user.setPassword(passwordEncoder.encode(request.getPassword()));

        user.setRole("USER");

        user = userRespostory.save(user);

        return new ResponseEntity<>("User registered successfully", HttpStatus.CREATED);
    }

    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>> getCsrfToken(
            CsrfToken csrfToken) {

        return ResponseEntity.ok(
                Map.of("message", "CSRF token initialized")
        );
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(
            @AuthenticationPrincipal Jwt jwt) {

        Map<String, Object> user = new HashMap<>();

        user.put("username", jwt.getSubject());
        user.put("authorities", jwt.getClaim("authorities"));

        return ResponseEntity.ok(user);
    }

    @PostMapping("/changePassword")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest request, @AuthenticationPrincipal Jwt jwt) {

        String username = jwt.getSubject();

        User u = userRespostory.findByUsername(username).orElseThrow(
                () ->
                        new UsernameNotFoundException("User not found with username: " + username)
        );

        if (passwordEncoder.matches(request.getOldPassword(), u.getPassword())) {
            u.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRespostory.save(u);
        } else {
            throw new BadCredentialsException("Invalid Passowrd");
        }


        return new ResponseEntity<>("Password changed successfully", HttpStatus.OK);
    }


    @PostMapping("/logout")
    public ResponseEntity<String> logout(
            @AuthenticationPrincipal Jwt jwt) {

        // Invalidate JWT in Redis
        jwtBlacklistService.revokeToken(jwt);

        // Delete JWT cookie
        ResponseCookie cookie = ResponseCookie.from("jwt", "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .sameSite("Lax")
                .maxAge(0)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body("Logout successful");
    }


}
