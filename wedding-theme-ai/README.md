# Wedding Theme AI

This project is a frontend + backend prototype that analyzes a wedding invitation card image and turns it into a reusable wedding website theme.

## Requirements

- Node.js
- VS Code
- Gemini API key

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```env
GEMINI_API_KEY=YOUR_KEY
GEMINI_MODEL=gemini-2.5-flash
```

3. Start the app:

```bash
npm run dev
```

4. Open the app in your browser:

```text
http://localhost:3000
```

## What it does

- Upload a wedding card image.
- Send the image to the backend.
- Analyze it with Gemini.
- Receive structured Theme JSON.
- Validate and apply the theme through the existing `applyTheme(theme)` engine.
- Keep the JSON editable for manual refinement.

## How the architecture works

```text
Wedding Card Image
     ↓
Frontend
     ↓
POST /api/analyze-theme
     ↓
Node.js Server
     ↓
Gemini API
     ↓
Theme JSON
     ↓
Backend Validation
     ↓
applyTheme(theme)
     ↓
CSS Variables
     ↓
Wedding Website Preview
```

## How to use it

1. Upload a wedding card.
2. Click "Analyze Wedding Card with AI".
3. Review the generated Theme JSON.
4. Edit the values manually if needed.
5. Click "Apply Theme".
6. The wedding preview updates automatically.

## Phase 2 notes

This version keeps the existing Phase 1 demo themes and manual editor behavior intact while adding a backend-powered AI flow.

The API key is stored only in `.env` and never exposed to the browser.

## Important

- No backend database is used.
- No user auth is implemented.
- No production deployment setup is included.
- This is a local prototype focused on the image-to-theme flow.
