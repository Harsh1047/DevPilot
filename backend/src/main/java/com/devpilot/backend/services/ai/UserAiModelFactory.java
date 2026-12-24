package com.devpilot.backend.services.ai;

import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
import org.springframework.ai.google.genai.text.GoogleGenAiTextEmbeddingModel;
import org.springframework.ai.google.genai.text.GoogleGenAiTextEmbeddingOptions;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.pgvector.PgVectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class UserAiModelFactory {

    private static final int EMBEDDING_DIMENSIONS = 1536;

    private final JdbcTemplate jdbcTemplate;
    private boolean vectorSchemaInitialized;

    @Value("${app.ai.groq.base-url:https://api.groq.com/openai/v1}")
    private String groqBaseUrl;

    @Value("${app.ai.groq.model:openai/gpt-oss-120b}")
    private String groqModel;

    public ChatModel chatModel(String apiKey) {
        OpenAiChatOptions options = OpenAiChatOptions.builder()
                .baseUrl(groqBaseUrl)
                .apiKey(apiKey)
                .model(groqModel)
                .build();
        return OpenAiChatModel.builder()
                .options(options)
                .build();
    }

    public synchronized VectorStore vectorStore(String geminiApiKey) {
        EmbeddingModel embeddingModel = new GoogleGenAiTextEmbeddingModel(
                GoogleGenAiEmbeddingConnectionDetails.builder()
                        .apiKey(geminiApiKey)
                        .build(),
                GoogleGenAiTextEmbeddingOptions.builder()
                        .model("gemini-embedding-001")
                        .dimensions(EMBEDDING_DIMENSIONS)
                        .taskType(GoogleGenAiTextEmbeddingOptions.TaskType.SEMANTIC_SIMILARITY)
                        .build());

        PgVectorStore vectorStore = PgVectorStore.builder(jdbcTemplate, embeddingModel)
                .dimensions(EMBEDDING_DIMENSIONS)
                .distanceType(PgVectorStore.PgDistanceType.COSINE_DISTANCE)
                .indexType(PgVectorStore.PgIndexType.HNSW)
                .initializeSchema(!vectorSchemaInitialized)
                .build();
        vectorStore.afterPropertiesSet();
        vectorSchemaInitialized = true;
        return vectorStore;
    }
}
