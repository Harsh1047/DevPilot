package com.devpilot.backend.dto;

public record AiApiKeyStatusResponse(
        boolean groqConfigured,
        boolean geminiConfigured) {
}
