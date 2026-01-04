# ScoreIt - AI-Powered Tuition Test & Practice Platform

A full-stack, dual-frontend platform for tuition institutes and students, optimized for exam preparation using PYQs and Generative AI.

## Project Structure

```
ScoreIt/
├── server/             # Node.js + Express + MongoDB
├── teacher-frontend/   # React (Teacher Portal)
└── student-frontend/   # React (Student Portal)
```

## Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

### 2. Backend Setup
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install express mongoose cors dotenv jsonwebtoken bcryptjs
   ```
3. Update specific configurations in `.env`.
4. Run the server:
   ```bash
   npm start
   ```

### 3. Frontend Setup (Teacher & Student)
1. Navigate to the respective frontend directory:
   ```bash
   cd teacher-frontend
   # OR
   cd student-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Tech Stack
- **Frontend:** React, Vite, React Router, Axios, TailwindCSS (configured via CDN/classes)
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **AI Integration:** OpenAI/Gemini (configured via server)
