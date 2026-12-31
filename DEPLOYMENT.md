# Deployment

## Render backend

1. Push this project to a GitHub repository.
2. In Render, create a Blueprint from that repository and use the root `render.yaml`.
3. Set `ADMIN_USERNAME`, a strong `ADMIN_PASSWORD`, and an initial `FRONTEND_URL` (use `http://localhost:5173` temporarily). Render generates `JWT_SECRET`.
4. After the frontend is deployed, set `FRONTEND_URL` to its origin (for example, `https://your-app.vercel.app`, with no trailing slash).
5. Copy the backend service URL for the Vercel configuration.

The backend currently stores users and students in memory, so that demo data resets whenever the service restarts or redeploys. Use a database before relying on it for persistent data.

## Vercel frontend

1. Import the same GitHub repository in Vercel and set the project root directory to `frontend`.
2. Set the environment variable `VITE_API_URL` to the Render URL followed by `/api` (for example, `https://your-api.onrender.com/api`).
3. Deploy the project. The Vite build command is `npm run build` and the output directory is `dist`.
4. Set the Render `FRONTEND_URL` environment variable to the deployed Vercel origin and redeploy/restart the backend.

For local development, copy `backend/.env.example` to `backend/.env` and replace the secret/password values. Copy `frontend/.env.example` to `frontend/.env` if you need a non-default API URL.
