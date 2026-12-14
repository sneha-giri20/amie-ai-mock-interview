# AI Mock Interview Platform (AMIE)

An AI-powered mock interview and behavioral analysis platform designed to help candidates prepare for technical and behavioral interviews. The platform combines real-time computer vision (MediaPipe) for eye-contact and posture analysis, speech recognition, and high-speed LLM inference (Groq) for dynamic questioning and scoring.

---

## 🚀 Features

- **Real-Time Behavioral Analysis**: Client-side computer vision with MediaPipe (FaceMesh & Pose) tracking eye contact, head stability, posture, and fidgeting in real-time.
- **AI-Powered Technical & Behavioral Interviews**: Dynamic question generation and real-time response evaluation powered by Groq LLM.
- **Voice & Speech Recognition**: Live speech-to-text transcription and verbal fluency evaluation.
- **ATS Resume Analysis**: Upload your PDF resume to extract key skills and receive automated ATS scoring and tailored interview practice plans.
- **Interactive Performance Analytics**: Historical interview metrics, radar charts, and progress trends powered by Chart.js and Recharts.
- **Personalized Practice Roadmaps**: Daily goals, milestones, and topic-wise practice roadmaps.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, MediaPipe (`@mediapipe/face_mesh`, `@mediapipe/pose`), Chart.js, Recharts, Lucide Icons, React Hook Form
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), Groq SDK, PDF-Parse, JWT, Multer
- **Architecture**: RESTful API with Vite reverse proxy for seamless local development

---

## 📂 Project Structure

```
ai-mock-interview/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB database connection
│   │   ├── controllers/     # Route controllers (Auth, AI, Session, etc.)
│   │   ├── middleware/      # Auth, error, and validation middleware
│   │   ├── models/          # Mongoose database models
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # AI, voice, and behavior analysis services
│   │   └── server.js        # Express application entry point
│   ├── scripts/             # Utility and test scripts
│   └── .env                 # Backend environment variables
├── src/
│   ├── components/          # Shared and UI components (Button, Modal, etc.)
│   ├── context/             # Auth, Theme, and Sidebar React contexts
│   ├── features/            # Feature modules (Analytics, Interview, Resume, etc.)
│   ├── hooks/               # Custom hooks (e.g., useWebcamAnalysis)
│   ├── styles/              # Global styles and Tailwind CSS
│   ├── App.jsx              # Application router and provider tree
│   └── main.jsx             # React entry point
├── package.json
└── vite.config.js
```

---

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (running locally or a MongoDB Atlas URI)
- [Groq API Key](https://console.groq.com/) (free tier available)

---

### 1. Backend Setup

```bash
cd ai-mock-interview/backend
npm install
```

Configure your `backend/.env` file:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ai-mock-interview
JWT_SECRET=super_secret_jwt_mock_interview_key_2026
GROQ_API_KEY=your_groq_api_key_here
```

Start the backend:
```bash
npm run dev
# Or npm start
```
The backend will run on `http://localhost:5000`.

---

### 2. Frontend Setup

In a new terminal window:
```bash
cd ai-mock-interview
npm install
npm run dev
```

The frontend will run on `http://localhost:5173` with all `/api` requests proxied to `http://localhost:5000`.
