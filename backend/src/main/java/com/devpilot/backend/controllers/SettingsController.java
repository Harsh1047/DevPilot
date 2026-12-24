package com.devpilot.backend.controllers;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.devpilot.backend.dto.AiApiKeyRequest;
import com.devpilot.backend.dto.AiApiKeyStatusResponse;
import com.devpilot.backend.security.CurrentUser;
import com.devpilot.backend.services.AiApiKeyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/settings/ai-keys")
@RequiredArgsConstructor
public class SettingsController {

    private final CurrentUser currentUser;
    private final AiApiKeyService aiApiKeyService;

    @GetMapping
    public AiApiKeyStatusResponse getApiKeyStatus() {
        UUID userId = currentUser.require().getId();
        return aiApiKeyService.status(userId);
    }

    @PutMapping("/{provider}")
    public AiApiKeyStatusResponse saveApiKey(
            @PathVariable String provider,
            @Valid @RequestBody AiApiKeyRequest request) {
        UUID userId = currentUser.require().getId();
        return aiApiKeyService.save(userId, provider, request.apiKey());
    }

    @DeleteMapping("/{provider}")
    public ResponseEntity<Void> deleteApiKey(@PathVariable String provider) {
        UUID userId = currentUser.require().getId();
        aiApiKeyService.delete(userId, provider);
        return ResponseEntity.noContent().build();
    }
}
