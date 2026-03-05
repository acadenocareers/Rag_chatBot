# Acadeno RAG Chatbot

A professional, WhatsApp-styled RAG (Retrieval-Augmented Generation) chatbot built for Acadeno Technologies.

## Features
- **WhatsApp-like UI**: Familiar interface with bubbles, headers, and smooth animations.
- **Dynamic Knowledge Base**: Upload PDFs via the Admin Dashboard to update the chatbot's knowledge instantly.
- **Groq Integration**: Powered by Groq's Llama models for lightning-fast, intelligent responses.
- **Cloud-Native Storage**: Uses Supabase for persistent document storage and indexing.
- **Auto-Repair PDF**: Automatically fixes corrupted or non-standard PDF files during upload.

## Setup Instructions

1. **Clone the repository.**
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Create a `.env.local` file in the root directory:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```
4. **Initialize Supabase**:
   - Create a bucket named `pdfs` in Supabase Storage.
   - Run the initial SQL to create the `documents_index` table (see `walkthrough.md`).
5. **Run the development server**:
   ```bash
   npm run dev
   ```

## Deployment (Vercel)

1. Connect your GitHub repository to Vercel.
2. Add the environment variables from `.env.local` to the Vercel Dashboard.
3. Deploy!

## Technology Stack
- **Framework**: Next.js (App Router)
- **Database/Storage**: Supabase
- **AI Model**: Llama-3.1 via Groq SDK
- **PDF Processing**: pdf-parse, pdf-lib (for auto-repair)
- **Animations**: Framer Motion
