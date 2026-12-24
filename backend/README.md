# Backend AI providers

Each user adds their own Groq and Google Gemini API keys from **Dashboard →
Settings**. The backend encrypts keys at rest using the existing server-side
token encryption key and never returns the secret values to the client.

Groq generates chat answers. Gemini creates repository embeddings during
indexing and query embeddings when searching code, so a Gemini key is required
to index repositories and both keys are required to ask questions. The
`gemini-embedding-001` model uses 1536 dimensions to match the pgvector schema.

Optional backend defaults:

- `GROQ_API_BASE_URL`: Groq's OpenAI-compatible endpoint; defaults to
  `https://api.groq.com/openai/v1`.
- `GROQ_CHAT_MODEL`: Groq model; defaults to `openai/gpt-oss-120b`.
