# ContentFlow – Content Publishing Workflow System

A full-stack web application that enables authors to create content and editors to manage publication through a structured workflow with enforced immutability on published content.

---

## Project Overview

ContentFlow implements a two-role publishing pipeline:
- **Authors** write drafts and submit them for editorial review
- **Editors** review submissions and either publish or reject them
- **Published content is permanently immutable** — enforced at both API and database levels

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6, Axios    |
| Styling    | Plain CSS with CSS custom properties|
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB with Mongoose ODM           |
| Auth       | JWT (jsonwebtoken) + bcryptjs       |
| Validation | express-validator                   |
| Toasts     | react-toastify                      |

---

## User Roles & Permissions

### AUTHOR
| Action                        | Allowed |
|-------------------------------|---------|
| Register / Login              | ✅      |
| Create content draft          | ✅      |
| Edit own draft/rejected content | ✅    |
| Submit draft for review       | ✅      |
| Delete own draft              | ✅      |
| Edit published content        | ❌ (blocked) |
| View own content              | ✅      |
| View other authors' content   | ❌      |

### EDITOR
| Action                        | Allowed |
|-------------------------------|---------|
| Register / Login              | ✅      |
| View all content              | ✅      |
| Publish submitted content     | ✅      |
| Reject submitted content      | ✅      |
| Edit any content              | ❌      |

---

## API Endpoints

### Authentication
| Method | Endpoint             | Description              | Auth Required |
|--------|----------------------|--------------------------|---------------|
| POST   | `/api/auth/register` | Register a new user      | No            |
| POST   | `/api/auth/login`    | Login and get JWT token  | No            |
| GET    | `/api/auth/me`       | Get current user info    | Yes           |

### Content (Author)
| Method | Endpoint                    | Description                    | Role   |
|--------|-----------------------------|--------------------------------|--------|
| POST   | `/api/content`              | Create a new draft             | Author |
| GET    | `/api/content/my`           | Get own content                | Author |
| PUT    | `/api/content/:id`          | Edit draft or rejected content | Author |
| PUT    | `/api/content/:id/submit`   | Submit draft for review        | Author |
| DELETE | `/api/content/:id`          | Delete own draft               | Author |

### Content (Editor)
| Method | Endpoint                    | Description                    | Role   |
|--------|-----------------------------|--------------------------------|--------|
| GET    | `/api/content/all`          | Get all content (filter by ?status=) | Editor |
| PUT    | `/api/content/:id/publish`  | Publish submitted content      | Editor |
| PUT    | `/api/content/:id/reject`   | Reject submitted content       | Editor |

### Shared
| Method | Endpoint            | Description           | Auth Required |
|--------|---------------------|-----------------------|---------------|
| GET    | `/api/content/:id`  | Get content by ID     | Yes           |

---

## Database Schema

### User
```
{
  name:      String (required, min 2)
  email:     String (required, unique)
  password:  String (hashed, bcrypt)
  role:      Enum ['author', 'editor']
  createdAt: Date
  updatedAt: Date
}
```

### Content
```
{
  title:           String (required, min 3, max 200)
  body:            String (required, min 10)
  status:          Enum ['draft', 'submitted', 'published', 'rejected']
  author:          ObjectId → User
  reviewedBy:      ObjectId → User (nullable)
  rejectionReason: String (nullable)
  publishedAt:     Date (nullable)
  createdAt:       Date
  updatedAt:       Date
}
```

---

## Content Workflow

```
[Author creates] → draft
       ↓
[Author submits] → submitted
       ↓
[Editor reviews]
   ↙         ↘
published   rejected
(immutable)    ↓
           [Author edits] → draft → submitted → ...
```

---

## Business Rule: Post-Publication Immutability

Published content **cannot be edited** by anyone. This is enforced at three levels:

1. **API level** – `PUT /api/content/:id` returns `403` if `status === 'published'`
2. **Database level** – Mongoose `pre('save')` hook blocks field modifications on published documents
3. **Frontend level** – Edit button is hidden for published content; EditContent page redirects away

---

## Project Structure

```
content-publishing-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── auth.controller.js  # Register, login, me
│   │   │   └── content.controller.js # All content operations
│   │   ├── middleware/
│   │   │   └── auth.middleware.js  # JWT protect + role restrict
│   │   ├── models/
│   │   │   ├── User.js             # User schema
│   │   │   └── Content.js          # Content schema + immutability hook
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   └── content.routes.js
│   │   └── server.js               # Express app entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js / .css
    │   │   ProtectedRoute.js
    │   │   └── StatusBadge.js
    │   ├── context/
    │   │   └── AuthContext.js      # Auth state + JWT management
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── author/
    │   │   │   ├── AuthorDashboard.js
    │   │   │   ├── CreateContent.js
    │   │   │   └── EditContent.js
    │   │   └── editor/
    │   │       ├── EditorDashboard.js
    │   │       └── ReviewContent.js
    │   ├── services/
    │   │   ├── api.js              # Axios instance + interceptors
    │   │   └── content.service.js  # Content API calls
    │   ├── App.js
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## Setup & Running Locally

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env: REACT_APP_API_URL=http://localhost:5000/api
npm start
```

---

## Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/content_publishing
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### Frontend `.env`
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## Live Deployment Links

- **Frontend:** _Add your deployment URL here_
- **Backend:** _Add your deployment URL here_

---

## Deployment Notes

### Backend (Render / Railway / Fly.io)
1. Set all environment variables in the platform dashboard
2. Build command: `npm install`
3. Start command: `npm start`

### Frontend (Vercel / Netlify)
1. Set `REACT_APP_API_URL` to your live backend URL
2. Build command: `npm run build`
3. Output directory: `build`
