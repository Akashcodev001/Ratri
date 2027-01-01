<div align="center">

  <br />

  <img src="apps/web/public/favicon.svg" alt="RATRI Logo" width="100" height="100" />

  <h1 align="center"><b>Ratri — Open-Source Watch Together &amp; Social Video Chat Platform</b></h1>

  <p align="center">
    <b>Real-Time Social Rooms • Synchronized Watch Parties • WebRTC &amp; LiveKit Voice/Video • Screen Sharing • Multiplayer Games</b>
  </p>

  <p align="center">
    <a href="https://ratri-silk.vercel.app" target="_blank">
      <img src="https://img.shields.io/badge/Live_App-https%3A%2F%2Fratri--silk.vercel.app-D81B48?style=for-the-badge&logo=vercel&logoColor=white" alt="Live App" />
    </a>
    <a href="https://ratri.onrender.com/v1" target="_blank">
      <img src="https://img.shields.io/badge/API_Status-Online-047857?style=for-the-badge&logo=render&logoColor=white" alt="Backend API" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-000000?style=for-the-badge" alt="MIT License" />
    </a>
  </p>

  <br />

  <img src="apps/web/public/hero_showcase.jpg" alt="Ratri Application Banner" width="100%" style="border-radius: 12px; box-shadow: 0 20px 40px -15px rgba(0,0,0,0.5);" />

  <br />
  <br />

</div>

---

## 🌟 Overview

**Ratri** (`https://ratri-silk.vercel.app/`) is a free, open-source, browser-based **real-time social room platform** for watching videos together, voice/video chatting, screen sharing, listening together, and playing multiplayer party games with friends.

> **Identity note:** This repository (`Akashcodev001/Ratri`) is the official open-source **social hangout and watch-together web app** built by Akash. It is **not** an OTT movie streaming subscription service and has no affiliation with `ratri.app` (Flowing Water Films Private Limited).

Explore the live app: [Home](https://ratri-silk.vercel.app/) · [Features](https://ratri-silk.vercel.app/features) · [Watch Together](https://ratri-silk.vercel.app/features/watch-together) · [Voice & Video](https://ratri-silk.vercel.app/features/voice-video) · [How It Works](https://ratri-silk.vercel.app/how-it-works) · [Guides](https://ratri-silk.vercel.app/guides) · [About](https://ratri-silk.vercel.app/about)

Designed with a **guest-first philosophy**, users can create an instant room in seconds, share a link or code, and invite friends to watch, talk, and listen together—with zero mandatory signups or software downloads.

### ⚡ Key Features

- 📺 **Synchronized Watch Party**: Sub-second video playback synchronization powered by WebSockets (`Socket.IO`). Host play/pause/seek events mirror instantly across all connected peers.
- 🎙️ **WebRTC Voice & Video**: Crystal-clear, peer-to-peer mesh media streams with adaptive bitrate control and active speaker indicators.
- 🖥️ **Browser Screen Sharing**: Share high-frame-rate desktop, window, or tab streams directly inside any room without extra extensions.
- 🎧 **Music & Chill Lounges**: Spatial audio listening rooms with shared queue management and interactive sound effects.
- 🛡️ **Enterprise Security & Isolation**: Strict room boundary isolation, JWT handshake validation, RBAC host controls, rate limiting, and Helmet CSP headers.
- 🎨 **Adaptive Themes**: Seamless dark & light mode support with high-contrast accessibility.

---

## 🛠️ Architecture & Tech Stack

RATRI is organized as a high-performance **pnpm monorepo**:

```mermaid
graph TD
    Client["🌐 React 19 Frontend (Vite 8 + Tailwind CSS 4)"]
    Gateway["🚀 NestJS 12 Gateway (Socket.IO + WebRTC Signaling)"]
    SFU["📡 LiveKit SFU (Optional Multi-Peer Media)"]
    DB[("🍃 MongoDB Atlas (Mongoose 9)")]

    Client <-->|"WebSockets / WSS"| Gateway
    Client <-->|"Peer-to-Peer / SFU Media"| SFU
    Gateway <-->|"Persistence & TTL Expiry"| DB
```

### 💻 Technologies Used

| Layer | Stack |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, TypeScript 6, Tailwind CSS 4, Three.js / R3F, GSAP, Lenis, Socket.IO Client, LiveKit Client |
| **Backend** | NestJS 12, Socket.IO, LiveKit Server SDK, WebRTC Signaling, RxJS, `class-validator`, Zod, Helmet, `@nestjs/throttler` |
| **Database** | MongoDB Atlas (Mongoose 9) with TTL room expiry (`purgeAt`) |
| **Shared Packages** | `@ratri/types`, `@ratri/validation` (pnpm workspaces + Turborepo) |
| **Quality & Hosting** | Oxlint, Vitest 4, CodeRabbit, GitHub Actions, Vercel (Frontend), Render Docker (Backend) |

---

## 📁 Repository Structure

```text
Ratri/
├── apps/
│   ├── api/                  # NestJS WebSockets & REST API
│   │   ├── src/
│   │   │   ├── auth/         # JWT Authentication & Handshakes
│   │   │   ├── rooms/        # Room State Gateway & WebRTC Signals
│   │   │   └── common/       # Rate Limiters & Security Filters
│   │   └── Dockerfile        # Production Docker configuration
│   └── web/                  # React Vite Frontend Application
│       ├── public/           # Favicons, SEO Sitemaps & Static Assets
│       └── src/
│           ├── components/   # UI Components & Header
│           ├── routes/       # Watch Party, Music Lounge & Room Routes
│           └── services/     # WebSockets & WebRTC Peer Connections
├── docker-compose.prod.yml   # Multi-container Production Orchestration
├── pnpm-workspace.yaml       # Monorepo Workspace Definitions
└── README.md
```

---

## 🚀 Getting Started Locally

Follow these steps to run RATRI on your machine:

### 1. Prerequisites
- **Node.js**: `v18.x` or `v20.x`
- **pnpm**: `v8.x` or `v9.x` (`npm i -g pnpm`)
- **MongoDB**: Local instance or MongoDB Atlas Connection String

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/Akashcodev001/Ratri.git
cd Ratri
pnpm install
```

### 3. Environment Setup
Copy `.env.example` to `.env` inside `apps/api/`:
```bash
# apps/api/.env
PORT=3000
NODE_ENV=development
JWT_SIGNING_KEY=your-32-character-secret-jwt-key
MONGODB_URI=mongodb://localhost:27017/ratri
CLIENT_ORIGIN=http://localhost:5173
```

### 4. Run Development Servers
Start both backend and frontend concurrently:
```bash
pnpm run dev
```

- **Frontend**: Available at `http://localhost:5173`
- **Backend API**: Available at `http://localhost:3000/v1`

---

## 🌐 Production Deployment

### Backend (Render Docker Service)
1. Deploy `apps/api/Dockerfile` on Render as a **Web Service**.
2. Set Environment Variables (`NODE_ENV=production`, `PORT=3000`, `JWT_SIGNING_KEY`, `MONGODB_URI`, `CLIENT_ORIGIN`).

### Frontend (Vercel)
1. Import repository on Vercel with Root Directory set to `apps/web`.
2. Set Framework Preset to **Vite**.
3. Add Environment Variables:
   - `VITE_API_URL` = `https://<your-render-backend-url>/v1`
   - `VITE_SOCKET_URL` = `https://<your-render-backend-url>`

---

## 🛡️ Security & Quality Standards

- 🔒 **Handshake JWT Auth**: Prevents unauthorized socket connections.
- 🛡️ **Room Boundaries**: Signals strictly blocked across different room IDs.
- ⚡ **Rate-Limiting**: `@nestjs/throttler` limits spam requests.
- 🌐 **Content Security Policy**: Hardened Helmet security headers.
- 🤖 **Automated Code Review**: Configured with CodeRabbit (`.coderabbit.yaml` and `.coderabbit/instructions/`) alongside GitHub Actions CI.

---

## 📄 License

Licensed under the [MIT License](LICENSE). Copyright (c) 2026 Akash ([Akashcodev001](https://github.com/Akashcodev001)).

---

## 👤 Author

Developed with ❤️ by **Akash ([Akashcodev001](https://github.com/Akashcodev001))**

---

<div align="center">
  <sub>Built with React, NestJS, WebRTC and Socket.IO. Star ⭐ the repository if you find it helpful!</sub>
</div>
