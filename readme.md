# 🌍 Kaptain Planet – Backend Server

A production-ready backend server for an **NGO + Portfolio + Blog platform**, built with **Node.js, Express, MongoDB**, and secured using **JWT-based authentication & role-based authorization**.

This backend powers:

* User & Admin authentication
* Role-based dashboards (Admin / User)
* NGO Project & Blog management
* Secure media upload (Cloudinary)

---

## 🚀 Tech Stack

* **Node.js** (ESM)
* **Express.js**
* **MongoDB Atlas**
* **JWT Authentication**
* **Bcrypt** (password hashing)
* **Multer** (file uploads)
* **Cloudinary** (image storage)
* **Slugify** (SEO-friendly URLs)
* **dotenv**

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
│   └── blog.controller.js
├── middlewares/
│   ├── auth.middleware.js
│   ├── role.middleware.js
│   ├── validate.middleware.js
│   └── multer.config.js
├── models/
│   ├── users.schema.js
│   └── blog.schema.js
├── routes/
│   ├── auth.routes.js
│   ├── users.routes.js
│   ├── admin.routes.js
│   └── blog.routes.js
├── index.js
```

---

## 🔐 Authentication & Authorization

### Roles

* `user`
* `admin`

### Security Rules

* Users **cannot access admin routes**
* Admin **cannot delete own account**
* Admin **cannot delete another admin**
* Role change only allowed via **admin API**
* Role validation done at **controller + helper level** (double protection)

---

## 🧑‍💻 AUTH APIs

### Register User

`POST /api/auth/register`

* Create new user
* Image upload supported
* Role is always forced to `user`

### Login

`POST /api/auth/login`

* JWT access token generated

### Logout

`POST /api/auth/logout`

---

## 👤 USER APIs (Logged-in Users)

### Get My Profile

`GET /api/users/me`

### Update My Profile

`PATCH /api/users/me`

* Can update phone & image only

---

## 🛡️ ADMIN APIs

### Get All Users

`GET /api/admin/users`

### Get User By ID

`GET /api/admin/users/:id`

### Update User (Role / Phone / Image)

`PATCH /api/admin/users/:id`

* Admin cannot change own role

### Delete User

`DELETE /api/admin/users/:id`

* Admin cannot delete self
* Admin cannot delete admin

---

## 📝 BLOG SYSTEM

### Blog Features

* Draft & Published status
* SEO-friendly slug
* Admin-only create/update/publish
* Public read access

---

### Create Blog (Admin)

`POST /api/admin/blogs`

### Update Blog (Admin)

`PATCH /api/admin/blogs/:id`

### Publish / Unpublish Blog

`PATCH /api/admin/blogs/:id/publish`

### Get All Blogs (Admin)

`GET /api/admin/blogs`

### Get Published Blogs (Public)

`GET /api/blogs`

### Get Blog by Slug

`GET /api/blogs/:slug`

---

## 🖼️ Image Handling

* Multer handles uploads
* Cloudinary stores images
* Old images auto-deleted on update
* Temporary files removed after upload

---

## 📦 Database Collections

### Users Collection

* name (unique)
* email (unique)
* password (hashed)
* phone
* image
* role
* createdAt
* updatedAt

### Posts (Blogs)

* title
* slug (unique)
* shortDescription
* content (array / rich blocks)
* category
* location
* date
* type (ngo / blog)
* coverImage
* status (draft / published)
* createdBy
* createdAt

---

## 🧪 Error Handling

* Centralized global error handler
* Try–catch in all controllers
* Proper HTTP status codes

---

## 🔒 Environment Variables

```env
PORT=5000
DB_USER=your_db_user
DB_PASS=your_db_pass
JWT_SECRET_KEY=your_secret_key
CLOUD_NAME=cloudinary_name
CLOUD_APIKEY=cloudinary_key
CLOUD_API_SECRET=cloudinary_secret
```

---

## ✅ Project Status

✔ Authentication system completed
✔ Role-based authorization completed
✔ Admin dashboard backend completed
✔ User dashboard backend completed
✔ Blog system completed
✔ Secure image upload completed
✔ Production-ready structure

---

## 👨‍💻 Author

**Kaptain Planet Backend**
Built as a learning + real-world NGO platform project.

---

## ⭐ Next Possible Improvements

* Pagination & search filters
* Refresh token system
* Rate limiting
* Comments & reactions on blogs
* Admin analytics APIs

---

🔥 *This backend follows industry-level best practices and is ready for frontend integration.*
