# AI Chatbot Setup Instructions

## Overview

This is an Angular chatbot application that connects to Groq's free AI model API. It features message history persistence, markdown rendering, typing indicators, and a modern UI built with Tailwind CSS.

## Prerequisites

- Node.js and npm installed
- A Groq API key (free)

## Getting Your Free Groq API Key

1. Go to [https://console.groq.com](https://console.groq.com)
2. Create a free account or sign in
3. Navigate to API Keys section
4. Click "Create API Key"
5. Give it a name (e.g., "Chatbot App")
6. Copy the API key (starts with `gsk_`)

## Setup Steps

### 1. Configure the API Key

**IMPORTANT:** Never commit your API key to Git!

Create a local environment file `src/environments/environment.local.ts` with your API key:

```typescript
export const environment = {
  production: false,
  groqApiKey: 'gsk_xxxxxxxxxxxxxxxxxxxxxxxxx',
};
```

This file is already in `.gitignore` and won't be pushed to GitHub.

### 2. Install Dependencies

Dependencies should already be installed, but if needed, run:

```bash
npm install
```

### 3. Run the Application

Start the development server:

```bash
npm start
```

Or using the Angular CLI directly:

```bash
ng serve
```

The app will be available at `http://localhost:4200/`

## Features

✅ **Chat Interface** - Clean, modern UI similar to ChatGPT
✅ **Message History** - Conversations are saved in localStorage
✅ **Clear Chat** - Button to clear conversation history
✅ **Typing Indicators** - Shows when the AI is generating a response
✅ **Markdown Support** - Renders formatted text, code blocks, lists, etc.
✅ **Responsive Design** - Works on desktop and mobile devices
✅ **Free API** - Uses Hugging Face's Mistral-7B model (free tier)

## How It Works

- The app uses Hugging Face's free inference API
- It connects to the Mistral-7B-Instruct model (open-source)
- Messages are stored in browser localStorage
- The chat maintains context from the last 10 messages
- Markdown is parsed and rendered for better formatting

## Troubleshooting

### API Key Issues

- Make sure your API key is correctly pasted in the environment files
- Ensure there are no extra spaces or quotes around the key

### Model Loading

- Hugging Face's free models may take 20-30 seconds to "wake up" on first use
- If you see a loading error, wait a moment and try again

### CORS Errors

- The Hugging Face API should work directly from the browser
- If you encounter CORS issues, the model might need time to load

## Customization

### Change the AI Model

Edit `src/app/services/chat.service.ts` and update the `apiUrl`:

```typescript
private apiUrl = 'https://api-inference.huggingface.co/models/YOUR_MODEL_HERE';
```

Popular free models:

- `mistralai/Mistral-7B-Instruct-v0.2` (currently used)
- `google/flan-t5-large`
- `facebook/blenderbot-400M-distill`

### Adjust Styling

The UI uses Tailwind CSS. Modify `src/app/app.component.html` and `src/app/app.component.css` to customize the appearance.

## Notes

- The free Hugging Face API has rate limits
- Models may take time to load if they haven't been used recently
- Message history is stored locally in your browser
- This is a frontend-only app; no backend server is required

## Support

If you encounter any issues, check:

1. Your API key is valid and correctly configured
2. The development server is running on port 4200
3. Your browser console for any error messages

Enjoy your AI chatbot! 🤖
