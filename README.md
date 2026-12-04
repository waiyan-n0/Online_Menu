# Online Menu — Multi-Tenant Restaurant Menu Management System

A full-stack multi-tenant digital menu platform built with **React**, **Tailwind CSS**, **Node.js**, **Express**, **MongoDB**, and **Cloudinary**. Super admins can create, manage, and generate scannable QR codes for restaurant shops, while shop owners can sign in to update their shop profile, contact details, logo, and menu data.

---

## Key Features

- **Multi-Tenant Shop Architecture:** Unique shop slugs (`/menu/:slug`) with separate authentication flows for super admins (`adminToken`) and shop owners (`token`).
- **Super Admin Dashboard & Onboarding:** Create and edit shops, inspect generated customer menu links, shop login links, and downloadable QR codes, and delete shops with automatic Cloudinary logo cleanup.
- **Shop Profile & Logo Management:** Update taglines, locations, phone numbers, social links, and shop logos via Cloudinary stream uploads with fallback letter avatars when no logo image is set.
- **Responsive UI & Alerts:** Styled with a consistent black, white, blue, and red Tailwind CSS palette, dynamic `Alert` notifications, and password visibility toggles on login forms.
- **Landing Page & Direct Contact:** Public landing page featuring scannable QR menu benefits and direct Viber/Telegram contact cards.

---

## Tech Stack

### Frontend
- **React** (with React Router)
- **Tailwind CSS**
- **Lucide React** (icons)
- **Vite**

### Backend
- **Node.js** & **Express**
- **MongoDB** & **Mongoose**
- **JSON Web Tokens (JWT)** & password hashing
- **Multer** (memory storage for multipart uploads)
- **Cloudinary** (`upload_stream` and asset deletion)

---

## Project Structure

```text
Online_Menu/
├── backend/              # Express API, controllers, routes, models, middleware
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   └── utils/
├── frontend/             # React + Vite application
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── App.jsx
│   └── package.json
└── README.md
```

*(Adjust folder names if your backend and frontend live at the root or in separate directories.)*

---

## Cloning & Setup Instructions

### 1. Clone the Repository

```bash
git clone [https://github.com/waiyan-n0/Online_Menu.git](https://github.com/waiyan-n0/Online_Menu.git)
cd Online_Menu
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with your environment variables:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SUPER_ADMIN=admin
SUPER_ADMIN_PASS=your_super_admin_password

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Start the backend server:

```bash
npm run dev
```

*(Use `npm start` if your `package.json` defines `start` instead of `dev`.)*

### 3. Frontend Setup

Open a new terminal in the project root:

```bash
cd frontend
npm install
```

Optionally create a `.env` file inside `frontend/`:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend development server:

```bash
npm run dev
```

---

## Default Routes

- `/` — Public landing page
- `/admin/login` — Super admin sign-in
- `/admin` — Super admin dashboard (list, create, edit, QR links, and delete shops)
- `/admin/create-shop` — Create or edit a restaurant shop
- `/menu/login` — Shop owner sign-in
- `/menu/:slug` — Public customer menu for a shop
- `/menu/:slug?mode#edit` — Shop owner menu and profile editing mode
