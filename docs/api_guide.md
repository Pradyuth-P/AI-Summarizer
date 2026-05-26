# API Reference Guide - AI Content Summarizer

This document details the backend REST API endpoints available in the AI Content Summarizer system.

---

## Base URLs
- Local Development Server: `http://localhost:5000`
- Docker Container URL: `http://localhost:5000`

---

## Authentication Endpoints

### 1. Register User
- **Route**: `POST /api/auth/register`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "username": "developer",
    "email": "dev@example.com",
    "password": "strongpassword123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "664ea0e9f1a23b456789abcd",
      "username": "developer",
      "email": "dev@example.com",
      "settings": {
        "theme": "dark",
        "preferredProvider": "auto",
        "preferredSummaryMode": "detailed"
      }
    }
  }
  ```

### 2. Login User
- **Route**: `POST /api/auth/login`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "email": "dev@example.com",
    "password": "strongpassword123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "664ea0e9f1a23b456789abcd",
      "username": "developer",
      "email": "dev@example.com",
      "settings": {
        "theme": "dark",
        "preferredProvider": "auto",
        "preferredSummaryMode": "detailed"
      }
    }
  }
  ```

### 3. Get User Profile
- **Route**: `GET /api/auth/me`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "user": {
      "id": "664ea0e9f1a23b456789abcd",
      "username": "developer",
      "email": "dev@example.com",
      "settings": {
        "theme": "dark",
        "preferredProvider": "auto",
        "preferredSummaryMode": "detailed"
      }
    }
  }
  ```

### 4. Update Preferences
- **Route**: `PUT /api/auth/settings`
- **Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <JWT_TOKEN>`
- **Request Body**:
  ```json
  {
    "theme": "light",
    "preferredProvider": "gemini",
    "preferredSummaryMode": "short"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "user": {
      "id": "664ea0e9f1a23b456789abcd",
      "username": "developer",
      "email": "dev@example.com",
      "settings": {
        "theme": "light",
        "preferredProvider": "gemini",
        "preferredSummaryMode": "short"
      }
    }
  }
  ```

---

## Document Endpoints

### 5. Upload File
- **Route**: `POST /upload`
- **Headers**:
  - `Content-Type: multipart/form-data`
  - `Authorization: Bearer <JWT_TOKEN>`
- **Request Parameters**:
  - `file`: (Binary document, allowed extensions: PDF, DOCX, TXT. Size $\le$ 100 MB)
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "664ea0f9f1a23b456789abce",
      "originalName": "sample_paper.pdf",
      "filename": "file-1716474105234-928374829.pdf",
      "path": "c:\\Users\\rprad\\OneDrive\\Desktop\\GEN-AI\\AI-Summarizer\\backend\\uploads\\file-1716474105234-928374829.pdf",
      "mimeType": "application/pdf",
      "size": 142095,
      "wordCount": 1850,
      "readingTime": 10,
      "extractedText": "Abstract. Generative pre-trained models have revolutionized...",
      "uploadedBy": "664ea0e9f1a23b456789abcd",
      "uploadDate": "2026-05-23T14:21:45.000Z"
    }
  }
  ```

### 6. Get User Uploads
- **Route**: `GET /documents`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "664ea0f9f1a23b456789abce",
        "originalName": "sample_paper.pdf",
        "mimeType": "application/pdf",
        "size": 142095,
        "wordCount": 1850,
        "readingTime": 10,
        "uploadDate": "2026-05-23T14:21:45.000Z"
      }
    ]
  }
  ```

---

## AI Summarization Endpoints

### 7. Run Summarizer
- **Route**: `POST /summarize`
- **Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <JWT_TOKEN>`
  - `x-openai-key`: `(Optional developer key override)`
  - `x-gemini-key`: `(Optional developer key override)`
  - `x-claude-key`: `(Optional developer key override)`
- **Request Body**:
  ```json
  {
    "documentId": "664ea0f9f1a23b456789abce",
    "mode": "detailed",
    "provider": "auto"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "664ea10cf1a23b456789abcf",
      "documentId": "664ea0f9f1a23b456789abce",
      "userId": "664ea0e9f1a23b456789abcd",
      "summaryText": "This research paper evaluates the performance of pre-trained LLMs...",
      "keywords": ["LLMs", "Generative AI", "Transformers", "NLP"],
      "sentiment": "Positive",
      "topics": ["Machine Learning", "Technology", "Research"],
      "actionItems": [
        "Benchmark GPT-4 and Gemini 1.5 side-by-side",
        "Incorporate custom embeddings into vector store"
      ],
      "executiveSummary": "A research paper overview detailing performance boosts in transformer models.",
      "documentContext": "Scientific literature targeting AI researchers.",
      "provider": "gemini",
      "mode": "detailed",
      "createdAt": "2026-05-23T14:22:04.000Z"
    }
  }
  ```

### 8. Run Deep Analysis
- **Route**: `POST /analyze`
- **Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <JWT_TOKEN>`
  - `x-openai-key`: `(Optional key)`
  - `x-gemini-key`: `(Optional key)`
  - `x-claude-key`: `(Optional key)`
- **Request Body**:
  ```json
  {
    "documentId": "664ea0f9f1a23b456789abce",
    "provider": "openai"
  }
  ```
- **Response (200 OK)**:
  *(Same structured JSON schema as `/summarize` but default-configured to generate exhaustive detailed analysis).*

### 9. Get Summaries History
- **Route**: `GET /history`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "_id": "664ea10cf1a23b456789abcf",
        "documentId": {
          "_id": "664ea0f9f1a23b456789abce",
          "originalName": "sample_paper.pdf",
          "mimeType": "application/pdf",
          "size": 142095,
          "wordCount": 1850,
          "readingTime": 10
        },
        "summaryText": "This research paper evaluates...",
        "provider": "gemini",
        "mode": "detailed",
        "createdAt": "2026-05-23T14:22:04.000Z"
      }
    ]
  }
  ```

### 10. Delete Log & Document
- **Route**: `DELETE /history/:id`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Summary deleted successfully"
  }
  ```
