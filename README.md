<div align="center">
  <img src="app/assets/icon.svg" alt="DevDate Logo" width="96" height="96" />
  <h1>DevDate</h1>
  <p><strong>Swipe. Match. Build Together.</strong></p>
  <p>
    A full-stack developer matchmaking and project squad collaboration mobile application built with
    <strong>React Native (Expo SDK 51)</strong>, <strong>Node.js / Express 5</strong>, <strong>MongoDB</strong>, and <strong>Socket.IO</strong>.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Expo-SDK%2051-18181B?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 51" />
    <img src="https://img.shields.io/badge/React%20Native-0.74.5-38BDF8?style=flat-square&logo=react&logoColor=18181B" alt="React Native 0.74.5" />
    <img src="https://img.shields.io/badge/Express-5.2.1-F5B731?style=flat-square&logo=express&logoColor=18181B" alt="Express 5" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose%209-22C55E?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Socket.IO-4.8.3-18181B?style=flat-square&logo=socketdotio&logoColor=white" alt="Socket.IO 4.8.3" />
    <img src="https://img.shields.io/badge/License-ISC-A855F7?style=flat-square" alt="License ISC" />
  </p>

  <p>
    <a href="#application-screens">Application Screens</a> •
    <a href="#key-features">Key Features</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#api--real-time-events">API &amp; Socket Events</a> •
    <a href="#getting-started">Getting Started</a>
  </p>
</div>

---

## Overview

Finding reliable teammates for hackathons, side projects, and early-stage MVPs in generic group chats is noisy and slow. **DevDate** brings structured, project-scoped developer matchmaking to Android, iOS, and Web:

1. **Create a Project Squad** with target team capacity, stage, roles, and required tech stack from a canonical skill taxonomy (`147` seeded skills across `15` categories).
2. **Discover Compatible Builders** through an interactive swipe deck filtered by skills, role, availability, and search query.
3. **Send Structured Invitations** tied directly to an open project slot with automatic duplicate, self-invite, and capacity enforcement.
4. **Unlock Real-Time Chat** the moment an invitation is accepted, powered by authenticated **Socket.IO** rooms, typing indicators, and live notifications.

---

## Application Screens

### 1. Core Navigation & Discovery

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screens/discover.png" alt="Discover Screen" width="200" /><br />
      <sub><strong>Discover Deck</strong><br />Swipe cards, match % &amp; core toolkit</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/role-filter.png" alt="Role Filter Modal" width="200" /><br />
      <sub><strong>Role &amp; Skill Filters</strong><br />Filter builders by discipline</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/matches.png" alt="Matches and Invitations Screen" width="200" /><br />
      <sub><strong>Matches &amp; Invites</strong><br />Incoming invites &amp; mutual matches</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/profile.png" alt="Developer Profile Screen" width="200" /><br />
      <sub><strong>Developer Profile</strong><br />Tech proficiency &amp; collaboration goals</sub>
    </td>
  </tr>
</table>

### 2. Project Management & Invitations

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screens/projects.png" alt="My Projects Screen" width="200" /><br />
      <sub><strong>My Projects</strong><br />Active squads &amp; open capacity</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/create-project-step1.png" alt="Create Project Step 1" width="200" /><br />
      <sub><strong>Create Project</strong><br />Details, category &amp; current stage</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/project-details.png" alt="Project Details Screen" width="200" /><br />
      <sub><strong>Project Squad View</strong><br />Current members &amp; open roles</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/invite-confirmation.png" alt="Invite Confirmation Sheet" width="200" /><br />
      <sub><strong>Send Invitation</strong><br />Project picker &amp; custom note</sub>
    </td>
  </tr>
</table>

### 3. Mutual Match, Real-Time Messaging & Alerts

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screens/match-modal.png" alt="Mutual Match Modal" width="200" /><br />
      <sub><strong>Mutual Match Reveal</strong><br />Stack synergy &amp; instant chat CTA</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/conversations.png" alt="Conversations List Screen" width="200" /><br />
      <sub><strong>Conversations Inbox</strong><br />Deduplicated active chat threads</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/chat-thread.png" alt="Active Chat Thread Screen" width="200" /><br />
      <sub><strong>Real-Time Chat</strong><br />Socket.IO messaging &amp; typing state</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/notifications.png" alt="Notifications Sheet" width="200" /><br />
      <sub><strong>Notifications Sheet</strong><br />Live invite, match &amp; message alerts</sub>
    </td>
  </tr>
</table>

### 4. Onboarding & Authentication

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screens/signup.png" alt="Sign Up Screen" width="200" /><br />
      <sub><strong>Create Account</strong><br />Role selection &amp; validation</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/otp-verification.png" alt="OTP Verification Screen" width="200" /><br />
      <sub><strong>6-Digit Email OTP</strong><br />10-minute bcrypt-hashed verification</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/login.png" alt="Login Screen" width="200" /><br />
      <sub><strong>Welcome Back Login</strong><br />JWT + SecureStore persistence</sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screens/forgot-password.png" alt="Forgot Password Screen" width="200" /><br />
      <sub><strong>Password Recovery</strong><br />15-minute reset token flow</sub>
    </td>
  </tr>
</table>

<details>
  <summary><strong>More Screens: Project Setup Steps, Invitation Details, Edit Profile &amp; Settings (5 screens)</strong></summary>
  <br />
  <table>
    <tr>
      <td align="center" width="20%">
        <img src="docs/screens/create-project-step2.png" alt="Create Project Step 2 Tech Stack" width="170" /><br />
        <sub><strong>Project Stack</strong><br />Canonical skill picker</sub>
      </td>
      <td align="center" width="20%">
        <img src="docs/screens/create-project-step3.png" alt="Create Project Step 3 Team Requirements" width="170" /><br />
        <sub><strong>Team &amp; Roles</strong><br />Capacity &amp; open roles</sub>
      </td>
      <td align="center" width="20%">
        <img src="docs/screens/invitation-details.png" alt="Invitation Details Modal" width="170" /><br />
        <sub><strong>Invite Details</strong><br />Project scope &amp; accept/decline</sub>
      </td>
      <td align="center" width="20%">
        <img src="docs/screens/edit-profile.png" alt="Edit Profile Screen" width="170" /><br />
        <sub><strong>Edit Profile</strong><br />Avatar, skills &amp; social links</sub>
      </td>
      <td align="center" width="20%">
        <img src="docs/screens/settings.png" alt="Settings and Account Screen" width="170" /><br />
        <sub><strong>Settings</strong><br />Notifications &amp; account prefs</sub>
      </td>
    </tr>
  </table>
</details>

---

## Key Features

- **Project-Scoped Developer Discovery:** Browse developer cards tailored to an active project, automatically excluding the project owner, existing squad members, previously passed candidates (`Swipe`), pending invitees, and accepted matches.
- **Tactile Swipe Deck & Filters:** Gesture-driven swipe cards powered by `react-native-reanimated` (`PASS` / `INTERESTED`), combined with keyword search and filtering by skills, engineering role, and availability.
- **Controlled Invitation Lifecycle:** Supports `Pending`, `Accepted`, `Rejected`, and `Withdrawn` states with strict ownership checks, project capacity checks (`OPEN` status & `teamSize.max`), and duplicate-invitation prevention.
- **Match-Gated Real-Time Chat:** Accepting an invitation creates an `ACCEPTED` `Match`, adds the developer to `project.members`, and unlocks a dedicated Socket.IO conversation room (`match:<matchId>`) with live typing indicators and persisted MongoDB chat history.
- **Live Notification System:** Dedicated per-user Socket.IO rooms (`user:<userId>`) push `new_notification` and `new_message` events instantly, backed by unread-count tracking and deduplication.
- **Hardened Authentication & Session Security:**
  - Mandatory 6-digit email OTP verification (`EmailOTP`, 10-minute TTL, bcrypt-hashed) via **Gmail SMTP (Nodemailer)** or **Brevo Transactional API**.
  - Dual-token JWT flow (`15m` access token + `7d` refresh token) stored securely with `expo-secure-store` on iOS/Android.
  - Refresh token rotation with replay/reuse attack detection across tracked `Session` records (automatically revoking all sessions if reuse is detected).
  - Password recovery via hashed 15-minute `PasswordReset` tokens and hosted `/reset-password` web page.
- **3-Tier Rate Limiting & Security Headers:**
  - Per-IP and per-account exponential backoff (`HTTP 429` + `Retry-After`) on authentication endpoints.
  - Public scraper limiter (`publicLimiter`) and user-ID-keyed authenticated limiter (`userActionLimiter`).
  - Helmet CSP headers, reverse-proxy support (`trust proxy`), and strict CORS origin allowlisting.
- **Offline Awareness & Render Wake-Up Handling:** Global `OfflineBanner` monitors Socket.IO connectivity while `api.js` performs startup health pre-warming and timeout retries for sleeping free-tier instances.

---

## Architecture

```mermaid
flowchart LR
    Mobile["Expo React Native App (Android / iOS / Web)"]
    AuthStore["Expo SecureStore (Access & Refresh Tokens)"]
    ApiClient["API Client (fetch + 401 Mutex Refresh)"]
    SocketClient["Socket.IO Client (Auth Handshake + Rooms)"]

    Express["Express 5 REST API (/api/*)"]
    RateLimit["3-Tier Rate Limiter + Helmet + CORS"]
    SocketServer["Socket.IO 4.8 Server (JWT Middleware)"]
    Mongo[("MongoDB (11 Collections)")]
    Mailer["Email Service (Brevo API / Gmail SMTP)"]

    Mobile --- AuthStore
    Mobile --> ApiClient
    Mobile --> SocketClient
    ApiClient -->|HTTPS REST| RateLimit
    RateLimit --> Express
    SocketClient <-->|WSS / Polling| SocketServer
    Express --> Mongo
    SocketServer --> Mongo
    Express --> Mailer
```

### Matchmaking & Collaboration Lifecycle

```mermaid
sequenceDiagram
    participant Lead as Project Lead
    participant API as Express API + MongoDB
    participant Socket as Socket.IO Server
    participant Dev as Developer

    Lead->>API: POST /api/discovery/swipe (PASS or INTERESTED)
    Lead->>API: POST /api/invitations (Pending Invite)
    API->>Socket: Emit new_notification -> user:devId
    Socket-->>Dev: Real-time Invitation Alert
    Dev->>API: PATCH /api/invitations/:id/accept
    API->>API: Add dev to Project.members & create Match (status: ACCEPTED)
    API->>Socket: Emit new_notification -> user:leadId
    Lead->>Socket: join_conversation + send_message
    Socket->>API: Persist Message & broadcast new_message
    Socket-->>Dev: Live Chat Message + Notification
```

---

## Tech Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Mobile & Web Frontend** | React Native `0.74.5`, Expo SDK `51` (`~51.0.39`), React `18.2.0`, React Native Reanimated `~3.10.1`, React Native SVG `15.2.0`, React Native Safe Area Context, Expo SecureStore `~13.0.2`, Expo AV `~14.0.7`, Expo Image Picker `~15.1.0`, Socket.IO Client `^4.8.3` |
| **Backend API** | Node.js (ES Modules), Express `^5.2.1`, Express Validator `^7.3.2`, Cookie Parser `^1.4.7`, dotenv `^17.4.2` |
| **Database & ODM** | MongoDB, Mongoose `^9.10.0` (with compound & TTL indexes) |
| **Real-Time Transport** | Socket.IO `^4.8.3` (`user:<id>` & `match:<matchId>` rooms) |
| **Security & Auth** | `jsonwebtoken` `^9.0.3`, `bcryptjs` `^3.0.3`, `helmet` `^8.3.0`, `cors` `^2.8.6`, `express-rate-limit` `^8.7.0` |
| **Email Delivery** | Nodemailer `^10.0.10` (Gmail/SMTP) & Brevo HTTP Transactional API |
| **Build & Hosting** | Expo Application Services (EAS Build APK profiles) & Render |

---

## Project Structure

```text
devd/
├── README.md
├── docs/
│   └── screens/                        # Tracked UI screenshots for README showcase
├── app/                                # React Native / Expo SDK 51 client
│   ├── App.js                          # Root shell, lazy-loaded screens & navigation state
│   ├── app.json                        # Expo manifest, permissions & splash config
│   ├── eas.json                        # EAS development, preview & production APK profiles
│   ├── assets/                         # App icon (icon.svg / icon.png), splash & landing video
│   ├── components/                     # 24 reusable UI components (cards, modals, nav, banners)
│   ├── context/AppContext.js           # Global auth, socket lifecycle, chat & app state
│   ├── data/skillsDatabase.js          # Client-side skill metadata & tag catalog
│   ├── screens/                        # Landing, Home (Discover), Projects, Matches, Chats, Profile
│   ├── styles/theme.js                 # Design tokens sampled from Redesigned-UI palette
│   └── utils/                          # api.js (401 refresh mutex, URL resolver), authStorage, avatar
└── backend/                            # Node.js / Express 5 / Socket.IO server
    ├── server.js                       # HTTP server & Socket.IO initialization entrypoint
    ├── public/                         # Hosted password reset web view (/reset-password)
    └── src/
        ├── app.js                      # Express middleware, health checks, rate limiters & routes
        ├── config/                     # cors.js, db.js, env.js (startup env validation)
        ├── middleware/                 # auth.js, ownership.js, rateLimiter.js, validate.js, errorHandler.js
        ├── models/                     # 11 Mongoose schemas (User, Project, Match, Message, etc.)
        ├── modules/                    # Feature modules: auth, skills, projects, discovery,
        │                               # invitations, notifications, matching, chat
        ├── scripts/                    # Seeders (seedSkills, seedDevelopers) & security/TTL checks
        ├── services/email.service.js   # Gmail SMTP + Brevo OTP & reset email sender
        ├── sockets/index.js            # Socket.IO auth middleware & real-time event handlers
        └── utils/                      # ApiError, asyncHandler, normalize, otp, token
```

---

## Database Models

| Collection / Model | Key Fields | Purpose |
| :--- | :--- | :--- |
| `User` | `name`, `email`, `passwordHash`, `isVerified`, `role`, `preferredRole`, `skills`, `interests`, `experience`, `availability`, `bio`, `github`, `linkedin`, `portfolio`, `avatar`, `location`, `lookingTo` | Developer identity, tech stack, and collaborator profile |
| `Project` | `title`, `description`, `owner`, `requiredSkills`, `interests`, `requiredRoles`, `category`, `duration`, `teamSize`, `members`, `image`, `status`, `lastActivityAt` | Project listings, capacity tracking, and active members |
| `Skill` | `name`, `aliases`, `categories` | Canonical taxonomy (`147` seeded skills across `15` categories) |
| `Swipe` | `user`, `project`, `developer`, `action` (`PASS` \| `INTERESTED`) | Project-scoped candidate swipe decisions |
| `Invitation` | `projectId`, `developerId`, `senderId`, `message`, `status` | Project invites (`Pending`, `Accepted`, `Rejected`, `Withdrawn`) |
| `Match` | `project`, `user`, `owner`, `status` (`ACCEPTED`) | Mutual collaboration record unlocking 1:1 messaging |
| `Message` | `match`, `sender`, `receiver`, `project`, `message` | Persisted chat messages per accepted match |
| `Notification` | `recipient`, `actor`, `type`, `project`, `match`, `invitation`, `message`, `readAt` | Real-time & unread-tracked user alerts |
| `Session` | `userId`, `refreshTokenHash`, `revoked`, `expiresAt`, `lastUsedAt`, `deviceInfo` | Device session tracking & refresh-token reuse detection |
| `EmailOTP` | `userId`, `email`, `hashedOTP`, `expiresAt` | Bcrypt-hashed 6-digit signup verification codes |
| `PasswordReset` | `userId`, `tokenHash`, `expiresAt` | Hashed 15-minute password recovery tokens |

---

## API & Real-Time Events

### REST API Endpoints (`60` Routes + Health Checks)

| Module | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Health & Views** | `/` | `GET /`, `GET /health`, `GET /api/health`, `GET /ping`, `GET /reset-password` |
| **Auth** | `/api/auth` | `POST /register`, `POST /verify-email`, `POST /login`, `POST /refresh`, `POST /logout`, `POST /logout-all`, `POST /forgot-password`, `POST /reset-password`, `GET /me`, `PUT /me`, `PATCH /me` |
| **Skills** | `/api/skills` | `GET /`, `GET /categories`, `GET /:id` |
| **Projects** | `/api/projects` | `POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `POST /:id/close`, `DELETE /:id` |
| **Discovery** | `/api/discovery` | `GET /developers`, `GET /developers/:id`, `POST /swipe` |
| **Invitations** | `/api/invitations` | `POST /`, `GET /received`, `GET /sent`, `GET /project/:projectId`, `GET /project/:projectId/stats`, `GET /:id`, `PATCH / POST /:id/accept`, `PATCH / POST /:id/reject`, `PATCH / POST /:id/withdraw` |
| **Matching** | `/api/matching` | `GET /invitations` (and `/pending`), `PATCH / POST /invitations/:id/accept` (`/approve`), `PATCH / POST /invitations/:id/reject` |
| **Notifications** | `/api/notifications` | `GET /`, `GET /unread-count`, `PATCH /read-all`, `PATCH /:id/read` |
| **Chat** | `/api/chat` | `GET /conversations`, `GET /conversations/:matchId/messages`, `POST /conversations/:matchId/messages` |

### Socket.IO Events

| Direction | Event | Description |
| :--- | :--- | :--- |
| **Client → Server** | `join_conversation` | Joins `match:<matchId>` room after verifying participant membership & `ACCEPTED` match status |
| **Client → Server** | `leave_conversation` | Leaves the `match:<matchId>` room |
| **Client → Server** | `send_message` | Validates & persists message via `chatService.sendMessage` and returns callback ack |
| **Client → Server** | `typing` / `stop_typing` | Broadcasts typing state to other participants in the conversation room |
| **Server → Client** | `new_message` | Pushed to both `match:<matchId>` and `user:<receiverId>` rooms on new chat messages |
| **Server → Client** | `new_notification` | Pushed to `user:<recipientId>` on invitations, acceptances, matches, and messages |
| **Server → Client** | `user_typing` / `user_stop_typing` | Relays sender typing status to the active match room |

---

## Getting Started

### Prerequisites

- **Node.js** `v18+` (with `npm`)
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Expo Go** on Android/iOS, or **Android Studio Emulator** / **Xcode Simulator**

### 1. Clone the Repository

```bash
git clone https://github.com/YAKSHITH-1/DevDate.git
cd DevDate
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` (use `backend/.env.example` as reference):

```dotenv
PORT=5000
NODE_ENV=development
APP_URL=http://localhost:5000
MONGO_URI=mongodb://127.0.0.1:27017/devdate

JWT_SECRET=replace_with_a_strong_access_secret
REFRESH_TOKEN_SECRET=replace_with_a_strong_refresh_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# Configure either Gmail SMTP or Brevo API key for OTP/reset emails
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
# BREVO_API_KEY=your_brevo_api_key
# BREVO_SENDER_EMAIL=no-reply@yourdomain.com
```

Seed the canonical skills catalog (and optionally sample developers), then start the API server:

```bash
npm run seed:skills
# Optional: seed sample developer profiles
npm run seed:devs

# Start in development mode (nodemon)
npm run dev
```

Verify the server is healthy at `http://localhost:5000/api/health`.

### 3. Mobile & Web Client Setup

```bash
cd ../app
npm install
```

Create `app/.env` pointing to your running backend (match the `PORT` configured in `backend/.env`):

- **Android Emulator:**
  ```dotenv
  EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api
  ```
- **Physical Phone on Same Wi-Fi (Expo Go):**
  ```dotenv
  EXPO_PUBLIC_API_URL=http://<YOUR_PC_LAN_IP>:5000/api
  ```
- **Production / Live Render Backend:**
  ```dotenv
  EXPO_PUBLIC_API_URL=https://devdate-27hf.onrender.com/api
  ```

Start Expo Metro bundler:

```bash
# Recommended for Android Emulator / local testing
npx expo start --localhost -c

# Or launch Android directly
npm run android
```

> [!TIP]
> If running on an **Android Emulator**, prefer `npx expo start --localhost -c` over `--tunnel` if the emulator lacks external DNS resolution, and run `adb reverse tcp:5000 tcp:5000` if targeting `localhost:5000`.

---

## Available Scripts & Verification

### Backend (`cd backend`)

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `npm run dev` | Starts Express + Socket.IO server with `nodemon` |
| `start` | `npm start` | Starts server in standard Node.js runtime |
| `seed:skills` | `npm run seed:skills` | Seeds `147` canonical skills & `15` categories |
| `seed:devs` | `npm run seed:devs` | Seeds sample developer profiles for local testing |
| `migrate:skills` | `npm run migrate:skills` | Migrates project skill strings to `Skill` ObjectIds |
| `test:ratelimit` | `npm run test:ratelimit` | Verifies auth exponential backoff & rate limiters |
| `test:auth` | `npm run test:auth` | Verifies JWT & Socket.IO auth hardening |
| `test:security` | `npm run test:security` | Verifies Helmet CSP headers & CORS policy |
| `test:ttl` | `npm run test:ttl` | Verifies MongoDB TTL indexes on OTP/session tokens |

### Mobile App (`cd app`)

| Script | Command | Description |
| :--- | :--- | :--- |
| `start` | `npm start` | Starts Expo Metro dev server |
| `android` | `npm run android` | Starts Expo on connected Android emulator/device |
| `ios` | `npm run ios` | Starts Expo on iOS Simulator |
| `web` | `npm run web` | Starts Expo Web target |

---

## Deployment

- **Backend (Render):** Configured with `app.set("trust proxy", 1)` for accurate IP rate limiting behind Render's proxy, production `BREVO_API_KEY` enforcement, and lightweight keep-alive health endpoints (`/health`, `/api/health`, `/cron/health`, `/ping`).
- **Android APK Builds (EAS Build):** `app/eas.json` defines `development`, `preview`, and `production` APK build profiles, injecting `EXPO_PUBLIC_API_URL=https://devdate-27hf.onrender.com` cleanly at compile time (`getApiBaseUrl()` throws an explicit diagnostic error in production native builds if the variable is missing rather than silently falling back to localhost).

---

## Authors & License

- **Authors:** **Yakshith** & **Shrikar**
- **Repository:** [YAKSHITH-1/DevDate](https://github.com/YAKSHITH-1/DevDate)
- **License:** `ISC`
