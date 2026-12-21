# MessageWMe

A real-time one-to-one chat app with an iMessage-style interface. Users sign in with Clerk, pick someone from their contacts and exchange text, photos and short videos. New messages and online status arrive instantly over Socket.io.

## Features

- Sign-in and sign-up with Clerk; user profiles are synced to MongoDB through a Clerk webhook
- Chats list sorted by latest message, plus a Contacts tab to start new conversations
- Real-time delivery and online indicators with Socket.io
- Photo (JPEG, PNG, GIF) and MP4 video messages up to 25 MB, stored on ImageKit
- Light and dark mode, accent color presets and selectable wallpapers
- Optional keyboard sounds while typing
- Responsive layout: two panes on desktop, list and conversation views on mobile

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, HeroUI, Zustand, React Router, Socket.io client |
| Backend | Node.js, Express 5, MongoDB with Mongoose, Socket.io, Multer |
| Services | Clerk (auth), ImageKit (media storage) |
| Deployment | Single Docker image (backend serves the built frontend) on Render |

## Project structure

```
backend/
  src/
    controllers/   auth and message handlers
    lib/           database, socket server, ImageKit, keep-alive cron
    middleware/    Clerk route protection, file upload limits
    models/        User and Message schemas
    routes/        /api/auth and /api/messages
    webhooks/      Clerk user sync
frontend/
  src/
    components/    chat UI, auth screens, theme and wallpaper pickers
    pages/         AuthPage, ChatPage
    store/         Zustand stores for auth/socket and chat state
```

## API

All `/api/messages` routes need a signed-in user.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/auth/check` | Returns the signed-in user |
| GET | `/api/messages/users` | All other users (Contacts) |
| GET | `/api/messages/conversations` | Users you have chatted with, newest first |
| GET | `/api/messages/:id` | Messages between you and user `:id` |
| POST | `/api/messages/send/:id` | Send a message (`text` and/or a `media` file, multipart form) |

## Running locally

1. Create `backend/.env`:

   ```
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   FRONTEND_URL=http://localhost:5173
   CLERK_PUBLISHABLE_KEY=pk_...
   CLERK_SECRET_KEY=sk_...
   CLERK_WEBHOOK_SIGNING_SECRET=whsec_...
   IMAGEKIT_PRIVATE_KEY=private_...
   ```

2. Create `frontend/.env`:

   ```
   VITE_CLERK_PUBLISHABLE_KEY=pk_...
   ```

3. Start both apps:

   ```bash
   cd backend && npm install && npm run dev
   cd frontend && npm install && npm run dev
   ```

   The frontend runs on http://localhost:5173 and talks to the backend on port 3000.

The Clerk webhook (`/api/webhooks/clerk`) has to reach the backend for new users to appear in the database. When testing locally, expose the backend with a tunnel such as ngrok and point the Clerk webhook to it.

## Docker

```bash
docker build --build-arg VITE_CLERK_PUBLISHABLE_KEY=pk_... -t messagewme .
docker run -p 5000:5000 --env-file backend/.env messagewme
```
