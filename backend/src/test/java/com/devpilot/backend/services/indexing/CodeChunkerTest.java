package com.devpilot.backend.services.indexing;

import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class CodeChunkerTest {

    @Test
    void rejectsContentWithNulBytes() {
        CodeChunker chunker = new CodeChunker(800, new CodeFileFilter());

        assertThrows(IllegalArgumentException.class,
                () -> chunker.chunkFile("repo-id", "src/main.cpp", "int main() {}" + (char) 0));
    }
}
