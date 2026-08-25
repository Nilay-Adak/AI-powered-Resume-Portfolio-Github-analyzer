# Codefolio AI — Production Full-Stack Platform

**AI-Powered Career Intelligence for Developers**  
Built with **React + Vite (Frontend)**, **Node.js + Express (Backend)**, **MongoDB Atlas (Database)**, and **Groq AI (Intelligence)**.

---

## 🚀 Quick Start — Two Terminals Setup

### 🖥️ Terminal 1 — Frontend (Client)

```bash
cd client
npm install
npm run dev
```

* **Local URL**: [http://localhost:5173](http://localhost:5173)
* **Local Network (Wi-Fi / Phone)**: `http://<YOUR_LOCAL_IP>:5173`
* Vite is pre-configured with `--host 0.0.0.0` for multi-device testing.

---

### ⚙️ Terminal 2 — Backend (Server)

```bash
cd server
npm install
npm run dev
```

* **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)
* The Express server listens on `0.0.0.0:5000` with permissive network CORS.

---

## 📁 Project Architecture

```text
codefolio-ai/
│
├── client/                     # Frontend (React 18 + Vite + Lucide Icons)
│   ├── src/
│   │   ├── components/         # Navbar, Sidebar, MobileDrawer, Toast, Skeleton
│   │   ├── context/            # AuthContext (JWT session management)
│   │   ├── pages/              # Overview, Resume, GitHub, Coding, Portfolio, AIChat, History, Roadmap, MockInterview, Login, Register
│   │   ├── services/           # api.js (Dynamic host detection & API calls)
│   │   ├── styles/             # Responsive CSS design system (320px to 1920px+)
│   │   ├── App.jsx             # Main router & layout controller
│   │   └── main.jsx            # Application entry point
│   ├── public/
│   ├── index.html
│   ├── vite.config.js          # Configured for host 0.0.0.0 on port 5173
│   ├── package.json
│   ├── .env                    # Optional custom VITE_API_URL
│   └── .env.example
│
├── server/                     # Backend (Node.js + Express + MongoDB + Groq)
│   ├── config/
│   │   └── db.js               # MongoDB Atlas connection with Mongoose
│   ├── models/                 # User, Analysis, ChatMessage, Activity schemas
│   ├── services/
│   │   └── groqService.js      # Groq AI API client with model fallback
│   ├── middleware/             # JWT auth middleware
│   ├── controllers/            # Auth, Analysis, Chat, History, Career controllers
│   ├── routes/                 # Express REST API routes
│   ├── utils/                  # Helper functions & response handlers
│   ├── server.js               # Express server listening on 0.0.0.0:5000
│   ├── package.json
│   ├── .env                    # Real credentials (gitignored)
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## 🔒 Security & Environment Variables

### Server Environment (`server/.env`)
```env
MONGODB_URI=your_mongodb_connection_string_here
GROQ_API_KEY=your_groq_api_key_here
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
CLIENT_URL=http://localhost:5173
```

* Neither `MONGODB_URI` nor `GROQ_API_KEY` are exposed to the browser or client bundle.
* Passwords are encrypted with **bcrypt** (salt rounds: 12).
* Authenticated API routes are guarded with **JWT Bearer tokens**.

---

## 📱 Multi-Device & Mobile Responsiveness

The user interface automatically adapts to:
* **Mobile Phones (320px – 480px)**: Compact header, slide-out mobile drawer, stacked cards, full-width inputs, touch-friendly targets.
* **Tablets (481px – 1024px)**: Collapsible sidebar, 2-column grid.
* **Laptops & Desktops (1025px – 1920px+)**: High-density analytics view with full navigation.
