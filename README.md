# DevTrack

DevTrack is a job-search workspace for keeping applications, interviews, recruiter contacts,
companies, documents, and follow-up reminders together. It gives each opportunity a clear status
and keeps its next steps easy to find.

## What DevTrack includes

- **Applications:** Create, update, search, filter, and track opportunities through their hiring
  stages.
- **Pipeline:** Review applications by status and move them between stages.
- **Interviews and reminders:** Save interview details, preparation notes, and follow-up dates.
- **Recruiters and companies:** Keep contact details and research alongside related opportunities.
- **Documents:** Upload files, link them to applications, and view, download, or remove them.
- **Dashboard and analytics:** Review application activity and hiring progress.
- **Accounts and profiles:** Register, sign in, and manage account and profile settings.
- **Responsive interface:** Use the workspace on desktop and mobile devices.

## Technology

| Area           | Technologies                                               |
| -------------- | ---------------------------------------------------------- |
| Frontend       | React, Vite, React Router, Framer Motion, Recharts, Lucide |
| Backend        | Node.js, Express                                           |
| Database       | MongoDB with Mongoose                                      |
| Authentication | JSON Web Tokens in HTTP-only cookies                       |
| File storage   | Cloudinary (optional; required for uploads)                |

## Project layout

```text
client/
  src/
    components/   Shared interface components
    context/      Authentication state
    pages/        Page-level views
    services/     API client
    App.jsx       Routes, page composition, and shared workspace views
    style.css     Application styles
server/
  config/         Database and Cloudinary setup
  controllers/    Request handling and application logic
  middleware/     Authentication and error handling
  models/         Mongoose data models
  routes/         API route definitions
  scripts/        Local development utilities
```

## Requirements

- Node.js and npm
- MongoDB running locally, or a MongoDB Atlas connection string
- A Cloudinary account only if you want to upload profile photos or documents

## Run locally

1. Install the root, frontend, and backend dependencies:

   ```powershell
   npm install
   npm --prefix client install
   npm --prefix server install
   ```

2. Create the backend environment file:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

3. Edit `server/.env`. Set `MONGODB_URI` to your database, and replace `JWT_SECRET` with a
   long, random value. Add your Cloudinary credentials if you plan to use uploads.

4. Start MongoDB, then run the frontend and backend:

   ```powershell
   npm run dev
   ```

5. Open the frontend at [http://localhost:5173](http://localhost:5173). The API runs at
   [http://localhost:5000](http://localhost:5000).

The root `dev` script starts both services. You can also start either service separately with
`npm --prefix client run dev` or `npm --prefix server run dev`.

For a separate frontend and backend deployment, set the frontend environment variable `Config`
to the backend API base URL, such as `https://your-api.onrender.com/api`. In Vercel, add it to
the frontend project's environment settings and redeploy. The frontend uses `/api` by default,
which works with the local Vite proxy.

To add sample records to a local development database, run:

```powershell
npm --prefix server run seed:test-user
```

The seeder writes to the database selected by `MONGODB_URI`. Do not run it against production.

## Code style

The repository uses Prettier for consistent formatting. Format the frontend, backend, and
documentation with:

```powershell
npm run format
```

Check formatting without changing files with:

```powershell
npm run format:check
```

## Build

Build the frontend production bundle with:

```powershell
npm run build
```

The generated frontend files are written to `client/dist`. The backend runs directly on Node.js
and does not have a separate compile step.

## Configuration

Copy `server/.env.example` to `server/.env` and configure the values for your environment:

| Variable                | Required    | Purpose                                                                                         |
| ----------------------- | ----------- | ----------------------------------------------------------------------------------------------- |
| `PORT`                  | No          | Backend port. Defaults to `5000`.                                                               |
| `CLIENT_URL`            | No          | Frontend origin allowed to make credentialed API requests. Defaults to `http://localhost:5173`. |
| `MONGODB_URI`           | Yes         | MongoDB connection string.                                                                      |
| `JWT_SECRET`            | Yes         | Secret used to sign login tokens. Use a strong, private value.                                  |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name.                                                                          |
| `CLOUDINARY_API_KEY`    | For uploads | Cloudinary API key.                                                                             |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret.                                                                          |

The frontend reads the backend API base URL from `Config` when set. Vite includes this value in
the browser bundle, so it is public configuration, not a secret. Do not put credentials or
tokens in it.

Never commit `server/.env` or put production credentials in `.env.example`. The example file uses
placeholders; keep real credentials in your local environment or deployment secret manager.

### Generate a JWT secret

With Node.js installed, run this command in your terminal:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

This prints a cryptographically secure 64-byte secret as hexadecimal text. Copy the output into
`JWT_SECRET` in `server/.env`. Keep the value private and do not commit it.

## Data and file storage

Application, interview, reminder, recruiter, and company records are stored in MongoDB and scoped
to the signed-in user. Uploaded document files and profile photos are stored in Cloudinary;
document metadata and application links are stored in MongoDB.

## Known limitations

- File uploads are unavailable until all three Cloudinary environment variables are configured.
- Cloudinary may block PDF delivery by default. If PDF previews or downloads are blocked, enable
  PDF delivery in the Cloudinary account's security settings.
- The project does not currently define dedicated automated test or lint scripts. Validate changes
  with the frontend production build and manual checks for affected API and UI flows.
- The frontend build can report a large JavaScript bundle warning. The build still completes; code
  splitting can be considered as a separate performance improvement.
- The demo-data seeder writes sample records to the database selected by `MONGODB_URI`. Use it
  only with a development database, never with production data.

## Deployment notes

- Deploy the frontend and backend as separate services, or configure a single host to serve both.
- Set `CLIENT_URL` to the deployed frontend origin.
- Set production database, JWT, and Cloudinary values through the hosting provider's secret
  configuration.
- Use HTTPS in production so authentication cookies are protected in transit.
