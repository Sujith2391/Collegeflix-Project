# Collegeflix Backend

Express + MongoDB API for the Collegeflix app. Handles memory storage and media uploads via Cloudinary.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file (see `.env.example`) and fill in your values:
   ```
   MONGO_URI=...
   PORT=5000
   ALLOWED_ORIGINS=http://localhost:3000
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   ```
3. Start the server:
   ```bash
   npm start        # runs with nodemon
   ```

## Security & Reliability Features

- **Environment validation** – the server exits on startup if `MONGO_URI` is missing.
- **CORS whitelist** – only origins listed in `ALLOWED_ORIGINS` (comma-separated) are allowed. Requests with no origin (e.g. curl) are permitted.
- **Rate limiting** – each IP is limited to **100 requests per minute** on `/api/*`; exceeding it returns `429`.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check, returns `{ "status": "ok" }` |
| GET | `/api/memories?page=&limit=` | Paginated list of memories |
| POST | `/api/memories` | Create a memory (multipart form, field `media` for file, max 50MB) |
