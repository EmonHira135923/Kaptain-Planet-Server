# 🌍 Kaptain Planet – Backend Server

[![Node.js](https://img.shields.io/badge/Node.js-v20-blue?logo=node.js)](https://nodejs.org/) 
[![Express](https://img.shields.io/badge/Express.js-v4.18-green?logo=express)](https://expressjs.com/) 
[![MongoDB](https://img.shields.io/badge/MongoDB-v6.0-green?logo=mongodb)](https://www.mongodb.com/) 
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A **production-ready backend server** for an **NGO + Portfolio + Blog platform**, built with **Node.js, Express, MongoDB**, and secured with **JWT-based authentication & role-based authorization**.

---

## 🚀 Features

- User & Admin authentication  
- Role-based dashboards (Admin / User)  
- NGO Project & Blog management  
- Secure media upload using Cloudinary  
- Rich blog content with SEO-friendly slugs  
- Comment & reply system with nested replies  
- Pagination, search, and category filtering  
- Production-ready error handling  

---

## 🛠 Tech Stack

- **Node.js (ESM)** – Server runtime  
- **Express.js** – Web framework  
- **MongoDB Atlas** – NoSQL database  
- **JWT** – Authentication  
- **Bcrypt** – Password hashing  
- **Multer + Streamifier** – File uploads  
- **Cloudinary** – Image storage  
- **Slugify** – SEO-friendly URLs  
- **dotenv** – Environment management  

---

## 📂 Project Structure

```bash
src/
├── app/
│   └── app.js
├── config/
│   ├── db.js
│   └── cloudinary.js
├── controllers/
│   ├── auth.controller.js
│   ├── users.controller.js
│   ├── blog.controller.js
│   └── comment.controller.js
├── middlewares/
│   ├── auth.middleware.js
│   ├── role.middleware.js
│   ├── validate.middleware.js
│   └── multer.config.js
├── models/
│   ├── users.schema.js
│   ├── blog.schema.js
│   └── comment.schema.js
├── routes/
│   ├── auth.routes.js
│   ├── users.routes.js
│   ├── admin.routes.js
│   ├── blog.routes.js
│   └── comment.routes.js
├── index.js
🔐 Authentication & Authorization
Roles

user

admin

Security Rules

Users cannot access admin routes

Admin cannot delete self or other admins

Role change only via admin API

Controller + middleware double validation

🧑‍💻 Auth APIs
Endpoint	Method	Description
/api/auth/register	POST	Register new user (role forced to user)
/api/auth/login	POST	Login & get JWT token
/api/auth/logout	POST	Logout user
👤 User APIs (Authenticated)
Endpoint	Method	Description
/api/users/me	GET	Get own profile
/api/users/me	PATCH	Update profile (phone, image)
🛡 Admin APIs
Endpoint	Method	Description
/api/admin/users	GET	Get all users
/api/admin/users/:id	GET	Get single user by ID
/api/admin/users/:id	PATCH	Update user (role / phone / image)
/api/admin/users/:id	DELETE	Delete user (restrictions applied)
📝 Blog APIs
Admin
Endpoint	Method	Description
/api/admin/blogs	POST	Create blog
/api/admin/blogs/:id	PATCH	Update blog
/api/admin/blogs/:id/publish	PATCH	Publish / unpublish blog
/api/admin/blogs	GET	Get all blogs
Public
Endpoint	Method	Description
/api/blogs	GET	Get published blogs (pagination + search + category)
/api/blogs/:slug	GET	Get blog by slug
💬 Comment & Reply APIs
Endpoint	Method	Description
/api/comments	POST	Add comment (user only)
/api/comments/reply	POST	Reply to comment (user only)
/api/blogs/:blogId/comments	GET	Get nested comments (approved only)
/api/comments/:id	DELETE	Delete comment (admin / owner)
🖼 Image Handling

Multer + memory storage

Cloudinary upload (old images auto-delete)

Streamifier handles buffer uploads

Temporary files removed after upload

📦 Database Collections
Users

name (unique)

email (unique)

password (hashed)

phone

image

role

createdAt / updatedAt

Posts (Blogs)

title, slug (unique)

shortDescription

content (array of rich blocks)

category, location, date, type

coverImage

status (draft / published)

createdBy, createdAt, updatedAt

Comments

blogId, userId, userName, userRole

comment, parentId, status, createdAt

🔒 Environment Variables
PORT=5000
DB_USER=your_db_user
DB_PASS=your_db_pass
JWT_SECRET_KEY=your_secret_key
CLOUD_NAME=cloudinary_name
CLOUD_APIKEY=cloudinary_key
CLOUD_API_SECRET=cloudinary_secret

✅ Project Status

Authentication system ✅

Role-based authorization ✅

Admin & User dashboard backend ✅

Blog system ✅

Comment & reply system ✅

Secure image upload ✅

Production-ready structure ✅

⭐ Next Improvements

Refresh token system

Rate limiting & security headers

Admin analytics APIs

Comment moderation

Advanced blog filters & search

👨‍💻 Author

Kaptain Planet Backend – Learning + Real-world NGO platform project

🔥 All APIs are production-ready and integrated with role-based security, file uploads, and nested comment system.