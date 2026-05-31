package com.nhom7.skincare.nhom7config;

import com.nhom7.skincare.nhom7entity.Nhom7Role;
import com.nhom7.skincare.nhom7entity.Nhom7User;
import com.nhom7.skincare.nhom7repository.Nhom7UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Optional;

@Component
public class Nhom7OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    @Autowired
    private Nhom7UserRepository nhom7UserRepository;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");
        String name  = oAuth2User.getAttribute("name");
        if (name == null) name = "User";

        Optional<Nhom7User> existing = nhom7UserRepository.findByEmail(email);
        Nhom7User user;

        if (existing.isPresent()) {
            user = existing.get();
        } else {
            String username = (email != null) ? email.split("@")[0] : "user";
            user = Nhom7User.builder()
                    .email(email)
                    .fullName(name)
                    .username(username)
                    .password("")
                    .role(Nhom7Role.USER)
                    .status(true)
                    .createdAt(LocalDateTime.now())
                    .build();
            user = nhom7UserRepository.save(user);
        }

        String redirectUrl = String.format(
                "http://localhost:8080/nhom7login.html?id=%d&name=%s&email=%s&role=%s",
                user.getId(),
                URLEncoder.encode(user.getFullName(), StandardCharsets.UTF_8),
                URLEncoder.encode(user.getEmail(),    StandardCharsets.UTF_8),
                URLEncoder.encode(user.getRole().name(), StandardCharsets.UTF_8)
        );

        response.sendRedirect(redirectUrl);
    }
}