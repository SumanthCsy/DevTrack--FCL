# DevTrack

DevTrack is a full-stack MERN job application manager built with React, Vite, Tailwind CSS, Express, Mongoose, and MongoDB.

## Features

- User registration and login with secure HTTP-only JWT cookies
- Protected profile and account management
- Application creation, editing, status history, search, filtering, and deletion
- Kanban application pipeline
- Interviews, reminders, recruiters, and companies
- Dashboard and analytics from MongoDB records
- Responsive dark glassmorphism interface

## Local setup

1. Install Node.js and MongoDB.
2. Install dependencies:

   ```powershell
   npm install
   npm --prefix client install
   npm --prefix server install
   ```

3. Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI`.
4. Start MongoDB.
5. Run the app:

   ```powershell
   npm run dev
   ```

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## MongoDB Atlas

Create a cluster, database user, and network access entry. Then set `MONGODB_URI` in `server/.env` to the Atlas connection string. Replace `JWT_SECRET` with a long random value before deployment.

## Cloudinary

Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to `server/.env` when implementing resume/document uploads.

## Deployment

- Frontend: Vercel
- Backend: Render
- Set `CLIENT_URL` to the deployed Vercel origin and enable HTTPS cookies in production.
