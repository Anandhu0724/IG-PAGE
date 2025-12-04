Here is a short README you can use for **this IG Manager frontend** (the Vite + React app you shared):

***

# MuLearn IG Manager (Frontend)

An animated, user-friendly dashboard for managing MuLearn Interest Group (IG) pages. IG leads and admins can edit content such as About, Prerequisites, Careers, Foundation Deck, Top Blogs, People to Follow, Team, and Office Hours with a live preview experience.

## Features

- Modern React + Vite frontend with Tailwind-style utility classes.  
- Auth-like entry screen (localStorage based) for login/logout.  
- Sidebar navigation for IG sections (About, Prerequisites, Careers, Foundation Deck, Top Blogs, People to Follow, Team, Office Hours).  
- Rich editor pane with live preview of all IG content.  
- Mobile-responsive layout with animated transitions and preview toggle.  
- Ready to connect to backend endpoints like `/api/v1/dashboard/ig/:id` (PATCH/GET).

## Tech Stack

- React + TypeScript  
- Vite  
- Lucide React icons  
- Local state for IG data (see `types.ts` and `constants.ts`)

## Getting Started

### Prerequisites

- Node.js (LTS recommended)

### Run Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables**

   Create a `.env.local` file in the project root and set:

   ```bash
   VITE_GEMINI_API_KEY=your_gemini_key_here   # if you later integrate Gemini
   ```

   (Right now the app works without calling Gemini; this key is only needed if you add model calls.)

3. **Start dev server**
   ```bash
   npm run dev
   ```

4. Open the printed localhost URL in your browser.

## Project Structure

- `App.tsx` – main layout, routing between sections, login simulation, save handler.  
- `constants.ts` – initial IG sample data (name, description, blogs, people, team, office hours).  
- `types.ts` – TypeScript types for IG data structures.  
- `index.tsx` – React entry point.  
- `vite.config.ts` – Vite configuration and env variable wiring.

## Connecting to Backend (Optional)

To hook this UI to the MuLearn backend

[1](https://ppl-ai-file-upload.s3.amazonaws.com/web/direct-files/attachments/39844552/a359789f-1ed3-4454-8e2c-529d8e1e92ec/README.md)
