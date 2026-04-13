package com.khidmati.api.controller;

import com.khidmati.api.entity.User;
import com.khidmati.api.repository.UserRepository;
import com.khidmati.api.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody Map<String, String> loginRequest) {
        String email = loginRequest.get("email");
        String password = loginRequest.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent() && userOpt.get().getPassword().equals(password)) {
            User user = userOpt.get();
            String jwt = jwtUtils.generateJwtToken(user.getEmail(), user.getRole());
            
            return ResponseEntity.ok(Map.of(
                "token", jwt,
                "role", user.getRole(),
                "email", user.getEmail()
            ));
        }

        return ResponseEntity.status(401).body(Map.of("message", "Identifiants incorrects"));
    }
}
