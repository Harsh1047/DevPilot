package com.devpilot.backend.services.ai;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.devpilot.backend.dto.ChatMessageResponse;
import com.devpilot.backend.dto.CitationDto;
import com.devpilot.backend.entity.ChatMessage;
import com.devpilot.backend.entity.MessageRole;
import com.devpilot.backend.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Generation step: call the user's chat provider and stream tokens to the browser over SSE.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ChatStreamHandler {

    private final ChatMessageRepository chatMessageRepository;
    private final CitationMapper citationMapper;

    public SseEmitter stream(
            ChatModel chatModel,
            UUID sessionId,
            ChatMessageResponse savedUserMessage,
            List<CitationDto> citations,
            String systemPrompt,
            String userPrompt) {

        SseEmitter emitter = new SseEmitter(RagSettings.STREAM_TIMEOUT_MS);
        StringBuilder fullReply = new StringBuilder();

        try {
            emitter.send(SseEmitter.event()
                    .name("user_message")
                    .data(savedUserMessage));

            ChatClient.builder(chatModel)
                    .build()
                    .prompt()
                    .system(systemPrompt)
                    .user(userPrompt)
                    .stream()
                    .content()
                    .subscribe(
                            token -> appendToken(emitter, fullReply, token),
                            err -> sendStreamError(emitter, err),
                            () -> completeStream(emitter, sessionId, fullReply, citations));
        } catch (Exception ex) {
            emitter.completeWithError(ex);
        }

        return emitter;
    }

    private void appendToken(SseEmitter emitter, StringBuilder fullReply, String token) {
        if (token == null || token.isEmpty()) {
            return;
        }
        fullReply.append(token);
        try {
            emitter.send(SseEmitter.event()
                    .name("token")
                    .data(token, MediaType.APPLICATION_JSON));
        } catch (IOException ex) {
            log.debug("Client disconnected while receiving chat stream", ex);
        } catch (IllegalStateException ex) {
            log.debug("Chat stream is no longer active", ex);
        }
    }

    private void completeStream(
            SseEmitter emitter,
            UUID sessionId,
            StringBuilder fullReply,
            List<CitationDto> citations) {
        if (fullReply.isEmpty()) {
            sendStreamError(emitter, new IllegalStateException("AI returned an empty response"));
            return;
        }

        try {
            ChatMessage assistant = chatMessageRepository.save(ChatMessage.builder()
                    .sessionId(sessionId)
                    .role(MessageRole.ASSISTANT)
                    .content(fullReply.toString())
                    .citations(citationMapper.toJson(citations))
                    .build());

            emitter.send(SseEmitter.event()
                    .name("assistant_message")
                    .data(toMessageResponse(assistant)));
            emitter.send(SseEmitter.event().name("done").data("[DONE]"));
            emitter.complete();
        } catch (Exception ex) {
            emitter.completeWithError(ex);
        }
    }

    private void sendStreamError(SseEmitter emitter, Throwable error) {
        log.error("Chat stream error", error);
        try {
            emitter.send(SseEmitter.event()
                    .name("error")
                    .data(Map.of(
                            "message", publicErrorMessage(error)),
                            MediaType.APPLICATION_JSON));
            emitter.complete();
        } catch (IOException sendError) {
            log.warn("Could not send chat stream error to the client", sendError);
            emitter.completeWithError(sendError);
        }
    }

    private String publicErrorMessage(Throwable error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if ("UnauthorizedException".equals(cause.getClass().getSimpleName())) {
                return "Groq rejected the saved API key. Check your Groq key in Settings.";
            }
        }
        String message = error.getMessage();
        if (message != null && !message.isBlank()) {
            return "The AI could not generate a reply: " + message;
        }
        return "The AI could not generate a reply. Check the backend logs for details.";
    }

    private ChatMessageResponse toMessageResponse(ChatMessage message) {
        return new ChatMessageResponse(
                message.getId(),
                message.getRole(),
                message.getContent(),
                citationMapper.fromJson(message.getCitations()),
                message.getCreatedAt());
    }
}
