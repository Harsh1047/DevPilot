package com.devpilot.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AiApiKeyRequest(
        @NotBlank @Size(max = 512) String apiKey) {
}
