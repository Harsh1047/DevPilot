package com.devpilot.backend.services;

import java.util.Locale;
import java.util.UUID;

import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.devpilot.backend.dto.AiApiKeyStatusResponse;
import com.devpilot.backend.entity.User;
import com.devpilot.backend.exceptions.BadRequestException;
import com.devpilot.backend.repository.UserRepo;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AiApiKeyService {

    private final UserRepo userRepo;
    private final TextEncryptor textEncryptor;

    @Transactional(readOnly = true)
    public AiApiKeyStatusResponse status(UUID userId) {
        User user = requireUser(userId);
        return new AiApiKeyStatusResponse(
                StringUtils.hasText(user.getEncryptedGroqApiKey()),
                StringUtils.hasText(user.getEncryptedGeminiApiKey()));
    }

    @Transactional
    public AiApiKeyStatusResponse save(UUID userId, String provider, String apiKey) {
        User user = requireUser(userId);
        String encryptedKey = textEncryptor.encrypt(apiKey.trim());

        switch (normalizeProvider(provider)) {
            case "GROQ" -> user.setEncryptedGroqApiKey(encryptedKey);
            case "GEMINI" -> user.setEncryptedGeminiApiKey(encryptedKey);
            default -> throw new BadRequestException("Unsupported AI provider");
        }

        userRepo.save(user);
        return new AiApiKeyStatusResponse(
                StringUtils.hasText(user.getEncryptedGroqApiKey()),
                StringUtils.hasText(user.getEncryptedGeminiApiKey()));
    }

    @Transactional
    public void delete(UUID userId, String provider) {
        User user = requireUser(userId);
        switch (normalizeProvider(provider)) {
            case "GROQ" -> user.setEncryptedGroqApiKey(null);
            case "GEMINI" -> user.setEncryptedGeminiApiKey(null);
            default -> throw new BadRequestException("Unsupported AI provider");
        }
        userRepo.save(user);
    }

    @Transactional(readOnly = true)
    public String requireGroqApiKey(UUID userId) {
        User user = requireUser(userId);
        if (!StringUtils.hasText(user.getEncryptedGroqApiKey())) {
            throw new BadRequestException("Add your Groq API key in Settings before asking questions.");
        }
        return textEncryptor.decrypt(user.getEncryptedGroqApiKey());
    }

    @Transactional(readOnly = true)
    public String requireGeminiApiKey(UUID userId) {
        User user = requireUser(userId);
        if (!StringUtils.hasText(user.getEncryptedGeminiApiKey())) {
            throw new BadRequestException(
                    "Add your Gemini API key in Settings before indexing repositories or asking questions.");
        }
        return textEncryptor.decrypt(user.getEncryptedGeminiApiKey());
    }

    private User requireUser(UUID userId) {
        return userRepo.findById(userId)
                .orElseThrow(() -> new BadRequestException("User account not found"));
    }

    private String normalizeProvider(String provider) {
        return provider == null ? "" : provider.trim().toUpperCase(Locale.ROOT);
    }

}
