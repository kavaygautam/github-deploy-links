# GitHub Deploy Links (MERN Stack)

A simple, beginner-friendly **MERN** (MongoDB, Express, React, Node.js) web app to save, search, edit, copy, and share your GitHub repository links along with their live deployed URLs.

## Folder Structure

```text
github-deploy-links/
├── backend/
│   ├── models/Project.js      # MongoDB schema
│   ├── routes/projects.js     # CRUD API routes
│   ├── server.js              # Express server entry point
│   ├── .env.example           # Backend environment variables template
│   └── package.json
├── frontend/
│   ├── src/App.jsx            # Main React UI
│   ├── src/index.css          # Styling
│   ├── src/main.jsx           # React entry point
│   ├── index.html
│   ├── vite.config.js         # Vite config with /api proxy
│   ├── .env.example           # Frontend environment variables template
│   └── package.json
├── .gitignore
└── README.md
```

## Features

- Add a project with Title, Tech Stack, GitHub Repo URL, Live Deploy URL, Status (`Live`, `Building`, `Paused`), and Description
- View all saved project links in a responsive card grid
- Open **Live Demo** or **GitHub Repo** in a new tab
- One-click **Copy Link** button
- **Edit** and **Delete** any project
- **Search** by title, description, or tech stack

---

## Run Locally

### Prerequisites
- [Node.js LTS](https://nodejs.org/)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Start the Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
The backend runs on `http://localhost:5000`.
Health check: `http://localhost:5000/api/health`

*(On PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.)*

### 2. Start the Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Deploy via GitHub (Free & Easy)

### Step 1: Push to GitHub
```bash
cd github-deploy-links
git init
git add .
git commit -m "Initial MERN GitHub Deploy Links app"
git branch -M main
git remote add origin https://github.com/<your-username>/github-deploy-links.git
git push -u origin main
```

### Step 2: Deploy Backend on Render
1. Go to [render.com](https://render.com) → **New Web Service** → connect your GitHub repo.
2. Set **Root Directory** to `backend`.
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. Add Environment Variables:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `CLIENT_URL` = your deployed frontend URL (e.g. `https://your-app.vercel.app`)
6. Copy your backend URL (e.g. `https://your-api.onrender.com`).

### Step 3: Deploy Frontend on Vercel
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import the same GitHub repo.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable:
   - `VITE_API_URL` = `https://your-api.onrender.com/api`
4. Click **Deploy** — you will get your live project link!
