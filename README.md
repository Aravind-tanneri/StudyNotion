

# StudyNotion - An Ed-Tech Platform

https://github.com/user-attachments/assets/ad976d55-4039-4582-9642-f9587deab58c

**Live Demo:** [StudyNotion](https://study-notion-frontend-gamma-red.vercel.app)

## 📖 Project Description
StudyNotion is a fully functional ed-tech platform that enables users to create, consume, and rate educational content. The platform aims to provide a seamless and interactive learning experience for students, making education more accessible and engaging, while giving instructors a platform to showcase their expertise.

## 🚀 Tech Stack
The platform is built using the MERN stack:
* **Front-end:** ReactJS, Tailwind CSS, Redux for state management.
* **Back-end:** NodeJS and ExpressJS utilizing a monolithic architecture.
* **Database:** MongoDB.

## ✨ Key Features
* **User Authentication:** Secure signup and login for students and instructors, complete with OTP verification and password reset capabilities.
* **Course Management:** Instructors can create, read, update, and delete courses, while students can view and rate them.
* **Payment Integration:** Seamless checkout flow integrated with Razorpay for course enrollment.
* **Cloud Media Management:** Integration with Cloudinary to store and manage all media content, including images and videos.
* **Markdown Formatting:** Course content is stored and rendered using Markdown for easier display.

## 🏗️ Architecture

```mermaid
flowchart TB
    User(["Student / Instructor / Admin"])

    subgraph Frontend["Frontend (React + Vite + Tailwind CSS)"]
        UI["Pages & Components"]
        Redux["Redux Toolkit Store (auth, profile, cart, course, viewCourse)"]
        Services["API Operations & Axios Connector"]
        RzpCheckout["Razorpay Checkout SDK"]
        UI <--> Redux
        UI --> Services
        Services --> RzpCheckout
    end

    subgraph Backend["Backend (Node.js + Express)"]
        Gateway["Express App (CORS, Cookie Parser, File Upload)"]
        Routes["API Routes (/api/auth, /api/course, /api/payment, /api/profile)"]
        AuthMW["JWT Auth & RBAC Middleware"]
        Controllers["Controllers (Auth, Course, Section, Subsection, Category, Payments, Profile, RatingAndReview)"]
        Models["Mongoose Models (User, Profile, Course, Section, SubSection, CourseProgress, OTP, RatingAndReview, Tag)"]

        Gateway --> Routes --> AuthMW --> Controllers --> Models
    end

    subgraph External["Database & External Services"]
        MongoDB[("MongoDB")]
        Cloudinary["Cloudinary (Images & Videos)"]
        RazorpayAPI["Razorpay API (Orders & Verification)"]
        SMTP["SMTP / Nodemailer (OTP & Receipts)"]
    end

    User --> UI
    Services -- "REST API (HTTPS / JSON)" --> Gateway
    RzpCheckout -- "Payment Modal & Signature" --> RazorpayAPI
    Models --> MongoDB
    Controllers --> Cloudinary
    Controllers --> RazorpayAPI
    Controllers --> SMTP
```

## 🌍 Deployment Infrastructure
* **Front-end:** Vercel.
* **Back-end:** Render.
* **Database:** MongoDB Atlas.
* **Media Storage:** Cloudinary.

## 🛠️ Local Setup & Running

### Prerequisites
- Node.js 18+ and npm
- A MongoDB database (local or MongoDB Atlas)
- Cloudinary, Razorpay (test mode), and SMTP credentials

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Fill in MONGODB_URL, JWT_SECRET, Cloudinary, SMTP, and Razorpay keys in server/.env
```

Optional — seed sample categories, courses, and demo accounts (`Student`, `Instructor`, `Admin`):
```bash
node scripts/seed.js
```

Start the backend server:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
# Fill in VITE_APP_BASE_URL and VITE_RAZORPAY_KEY in frontend/.env
npm run dev
```

The frontend runs at `http://localhost:5173` and connects to the backend at `http://localhost:4000/api`.

## 🧪 Testing & Verification
```bash
# Backend unit tests
cd server
npm test

# Frontend lint & production build
cd frontend
npm run lint
npm run build
```

## 🎬 Demo Preview
A 3-minute narrated product walkthrough (covering Home, Login/RBAC, Catalog & Razorpay checkout, Student video player, Instructor analytics, and Admin governance) is available in [artifacts/product-demo/product-demo.mp4](artifacts/product-demo/product-demo.mp4) with [thumbnail.png](artifacts/product-demo/thumbnail.png).

## 🔮 Future Enhancements
* **Gamification:** Adding badges, points, and leaderboards to increase user engagement.
* **Personalized Learning Paths:** Creating tailored paths based on student interests.
* **Mobile App:** Expanding reach and convenience with a dedicated mobile application.

---
*Developed with ❤️*
