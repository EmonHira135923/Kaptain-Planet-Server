# 🌍 Kaptain Planet – Backend Server

[![Node.js](https://img.shields.io/badge/Node.js-v20-blue?logo=node.js)](https://nodejs.org/) 
[![Express](https://img.shields.io/badge/Express.js-v4.18-green?logo=express)](https://expressjs.com/) 
[![MongoDB](https://img.shields.io/badge/MongoDB-v6.0-green?logo=mongodb)](https://www.mongodb.com/) 
[![Cloudinary](https://img.shields.io/badge/Cloudinary-blue?logo=cloudinary)](https://cloudinary.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A **production-ready backend server** for an **NGO + Portfolio + Blog platform**, built with **Node.js, Express, MongoDB**, and secured with **JWT-based authentication & role-based authorization**.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
  - [Authentication](#-authentication)
  - [Users](#-users)
  - [Admin](#-admin)
  - [Blogs](#-blogs)
  - [Projects](#-projects)
  - [Comments](#-comments)
- [Database Models](#-database-models)
- [Environment Variables](#-environment-variables)
- [Setup & Installation](#-setup--installation)
- [Deployment](#-deployment)
- [API Testing](#-api-testing)
- [Error Handling](#-error-handling)
- [Security Features](#-security-features)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🔐 Authentication & Authorization
- **JWT-based authentication** with secure token handling
- **Role-based access control** (Admin, User)
- **Protected routes** with middleware validation
- **Secure password hashing** with bcrypt

### 📝 Content Management
- **Rich blog system** with SEO-friendly slugs
- **Multi-image project management**
- **Category & tag filtering** for content discovery
- **Pagination & search functionality**
- **Draft/Published workflow** for blogs

### 💬 Social Features
- **Nested comment system** with replies
- **Comment moderation** (approved/pending)
- **User profile integration** in comments

### 🖼 Media Management
- **Cloudinary integration** for image storage
- **Automatic image optimization**
- **Multiple image upload** support
- **Image deletion from cloud** when content is removed

### 🛡 Security
- **Input validation** on all endpoints
- **XSS protection**
- **Rate limiting** (configurable)
- **CORS configuration**
- **Helmet.js** for security headers

---

## 🛠 Tech Stack

| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | Runtime Environment | v20+ |
| **Express.js** | Web Framework | v4.18+ |
| **MongoDB Atlas** | NoSQL Database | v6.0+ |
| **JWT** | Authentication | v9.0+ |
| **Bcrypt.js** | Password Hashing | v5.1+ |
| **Multer + Streamifier** | File Uploads | v1.4+ |
| **Cloudinary** | Image Storage | v1.40+ |
| **Slugify** | SEO-friendly URLs | v1.6+ |
| **dotenv** | Environment Management | v16.3+ |
| **CORS** | Cross-Origin Resource Sharing | v2.8+ |
| **Helmet** | Security Headers | v7.0+ |
| **Express Rate Limit** | Rate Limiting | v7.0+ |

---

## 📂 Project Structure

```bash
src/
├── app/
│   └── app.js              # Express app configuration
├── config/
│   ├── db.js               # MongoDB connection
│   └── cloudinary.js       # Cloudinary configuration
├── controllers/
│   ├── auth.controller.js  # Authentication logic
│   ├── users.controller.js # User management
│   ├── blog.controller.js  # Blog CRUD operations
│   ├── project.controller.js # Project management
│   └── comment.controller.js # Comment system
├── middlewares/
│   ├── auth.middleware.js  # JWT verification
│   ├── role.middleware.js  # Role-based access
│   ├── validate.middleware.js # Input validation
│   └── multer.config.js    # File upload configuration
├── models/
│   ├── users.schema.js     # User schema & validation
│   ├── blog.schema.js      # Blog schema & validation
│   ├── project.schema.js   # Project schema
│   └── comment.schema.js   # Comment schema
├── routes/
│   ├── auth.routes.js      # Authentication endpoints
│   ├── users.routes.js     # User endpoints
│   ├── admin.routes.js     # Admin-specific endpoints
│   ├── blog.routes.js      # Blog endpoints
│   ├── project.routes.js   # Project endpoints
│   └── comment.routes.js   # Comment endpoints
├── utils/
│   ├── logger.js           # Logging utility
│   └── helpers.js          # Helper functions
└── index.js               # Server entry point
```

---

## 📚 API Documentation

### 🔐 Authentication

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/auth/register` | POST | Register new user | No |
| `/api/auth/login` | POST | Login & get JWT token | No |
| `/api/auth/logout` | POST | Logout user | Yes |

**Register Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "phone": "+1234567890"
}
```

**Login Request:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### 👤 Users

| Endpoint | Method | Description | Auth Required | Role Required |
|----------|--------|-------------|---------------|---------------|
| `/api/users/me` | GET | Get own profile | Yes | User/Admin |
| `/api/users/me` | PATCH | Update profile | Yes | User/Admin |

**Update Profile Request:**
```json
{
  "phone": "+1234567890",
  "image": "file" // FormData
}
```

### 🛡 Admin

| Endpoint | Method | Description | Auth Required | Role Required |
|----------|--------|-------------|---------------|---------------|
| `/api/admin/users` | GET | Get all users | Yes | Admin |
| `/api/admin/users/:id` | GET | Get single user | Yes | Admin |
| `/api/admin/users/:id` | PATCH | Update user | Yes | Admin |
| `/api/admin/users/:id` | DELETE | Delete user | Yes | Admin |

**Security Rules:**
- Admins cannot delete themselves
- Admins cannot delete other admins
- Role changes only via admin API
- Double validation in controller + middleware

### 📝 Blogs

#### Public Endpoints

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/blogs` | GET | Get published blogs (with pagination) | No |
| `/api/blogs/:slug` | GET | Get blog by slug | No |

**Query Parameters for `/api/blogs`:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 6)
- `search`: Search term for title/description
- `category`: Filter by category

**Response:**
```json
{
  "success": true,
  "page": 1,
  "total": 45,
  "totalPages": 8,
  "blogs": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Sample Blog",
      "slug": "sample-blog",
      "shortDescription": "Blog description...",
      "coverImage": {
        "url": "https://res.cloudinary.com/...",
        "public_id": "blogs/xyz"
      },
      "category": "Technology",
      "date": "2024-01-15",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### Admin Endpoints

| Endpoint | Method | Description | Auth Required | Role Required |
|----------|--------|-------------|---------------|---------------|
| `/api/admin/blogs` | POST | Create blog | Yes | Admin |
| `/api/admin/blogs` | GET | Get all blogs (including drafts) | Yes | Admin |
| `/api/admin/blogs/:id` | GET | Get blog by ID | Yes | Admin |
| `/api/admin/blogs/:id` | PATCH | Update blog | Yes | Admin |
| `/api/admin/blogs/:id/publish` | PATCH | Publish/unpublish blog | Yes | Admin |
| `/api/admin/blogs/:id` | DELETE | Delete blog | Yes | Admin |

**Create Blog Request (FormData):**
```
title: "My New Blog"
shortDescription: "Brief description..."
category: "Technology"
location: "New York"
date: "2024-01-20"
type: "draft" or "published"
content: JSON string of content array
coverImage: File (1350x750px recommended)
```

**Content Array Structure:**
```json
[
  {
    "type": "paragraph",
    "text": "First paragraph content..."
  },
  {
    "type": "heading",
    "level": 2,
    "text": "Section Title"
  },
  {
    "type": "image",
    "url": "https://res.cloudinary.com/...",
    "alt": "Image description"
  }
]
```

### 🏗 Projects

| Endpoint | Method | Description | Auth Required | Role Required |
|----------|--------|-------------|---------------|---------------|
| `/api/projects` | GET | Get all projects | No | - |
| `/api/projects/:id` | GET | Get project by ID | No | - |
| `/api/admin/projects` | POST | Create project | Yes | Admin |
| `/api/admin/projects/:id` | PUT | Update project | Yes | Admin |
| `/api/admin/projects/:id` | DELETE | Delete project | Yes | Admin |

**Project Fields:**
```json
{
  "title": "Project Title",
  "slug": "project-title",
  "description": "Project description",
  "quote": "Inspirational quote",
  "content_description1": "First content section",
  "content_description2": "Second content section",
  "location": "Project location",
  "category": "Category name",
  "date": "2024-01-15",
  "image": "main image URL",
  "image1": "additional image 1",
  "image2": "additional image 2",
  "image3": "additional image 3"
}
```

### 💬 Comments

| Endpoint | Method | Description | Auth Required | Role Required |
|----------|--------|-------------|---------------|---------------|
| `/api/comments` | POST | Add comment | Yes | User |
| `/api/comments/reply` | POST | Reply to comment | Yes | User |
| `/api/comments/:id` | DELETE | Delete comment | Yes | User/Admin |
| `/api/blogs/:slug/comments` | GET | Get blog comments | No | - |
| `/api/projects/:projectId/comments` | GET | Get project comments | No | - |

**Add Comment Request:**
```json
{
  "blogId": "507f1f77bcf86cd799439011",
  // OR "projectId": "..."
  // OR "slug": "blog-slug"
  "comment": "This is a comment"
}
```

**Reply Request:**
```json
{
  "blogId": "507f1f77bcf86cd799439011",
  "parentId": "parent-comment-id",
  "comment": "This is a reply"
}
```

**Comment Response Structure:**
```json
{
  "_id": "comment-id",
  "blogId": "blog-id",
  "userId": "user-id",
  "userName": "John Doe",
  "userRole": "user",
  "comment": "Comment text",
  "parentId": null,
  "replies": [
    {
      "_id": "reply-id",
      "comment": "Reply text",
      "userName": "Jane Smith",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

## 🗄 Database Models

### User Schema
```javascript
{
  name: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  image: {
    url: String,
    public_id: String
  },
  role: { 
    type: String, 
    enum: ["user", "admin"], 
    default: "user" 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### Blog Schema
```javascript
{
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  shortDescription: { type: String, required: true },
  content: [{
    type: { type: String, enum: ["paragraph", "heading", "image"] },
    text: String,
    level: Number,
    url: String,
    alt: String
  }],
  category: { type: String, required: true },
  location: String,
  date: { type: Date, required: true },
  type: { 
    type: String, 
    enum: ["draft", "published"], 
    default: "draft" 
  },
  coverImage: {
    url: String,
    public_id: String
  },
  createdBy: { type: ObjectId, ref: "User" },
  status: { 
    type: String, 
    enum: ["draft", "published"], 
    default: "draft" 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

### Comment Schema
```javascript
{
  blogId: { type: ObjectId, ref: "Blog" },
  projectId: { type: ObjectId, ref: "Project" },
  targetId: { type: ObjectId, required: true },
  collection: { 
    type: String, 
    enum: ["blog", "project"], 
    required: true 
  },
  userId: { type: ObjectId, ref: "User", required: true },
  userName: { type: String, required: true },
  userRole: { type: String, enum: ["user", "admin"], required: true },
  comment: { type: String, required: true },
  parentId: { type: ObjectId, ref: "Comment" },
  status: { 
    type: String, 
    enum: ["pending", "approved", "rejected"], 
    default: "approved" 
  },
  createdAt: { type: Date, default: Date.now }
}
```

### Project Schema
```javascript
{
  title: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  quote: String,
  content_description1: String,
  content_description2: String,
  location: String,
  category: String,
  date: { type: Date, default: Date.now },
  image: String,
  image1: String,
  image2: String,
  image3: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}
```

---

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kaptainplanet?retryWrites=true&w=majority
DB_NAME=kaptainplanet

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Security
CORS_ORIGIN=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# Optional: Redis for rate limiting (if using)
REDIS_URL=redis://localhost:6379
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js (v20 or higher)
- MongoDB Atlas account or local MongoDB
- Cloudinary account
- Git

### Installation Steps

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/kaptain-planet-backend.git
cd kaptain-planet-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your credentials
```

4. **Start the development server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

5. **Run tests**
```bash
npm test
```

### Docker Setup (Alternative)

```bash
# Build Docker image
docker build -t kaptain-planet-backend .

# Run container
docker run -p 5000:5000 --env-file .env kaptain-planet-backend

# Using docker-compose
docker-compose up -d
```

---

## 📦 Deployment

### Deploy to Heroku

1. **Create Heroku app**
```bash
heroku create kaptain-planet-backend
```

2. **Set environment variables**
```bash
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
# ... set all other env vars
```

3. **Deploy**
```bash
git push heroku main
```

### Deploy to AWS EC2

1. **Connect to EC2 instance**
```bash
ssh -i your-key.pem ec2-user@your-ec2-ip
```

2. **Clone and setup**
```bash
git clone https://github.com/yourusername/kaptain-planet-backend.git
cd kaptain-planet-backend
npm install
```

3. **Setup PM2 for process management**
```bash
npm install -g pm2
pm2 start index.js --name kaptain-planet
pm2 startup
pm2 save
```

4. **Configure Nginx**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🔍 API Testing

### Using Postman

1. **Import Postman Collection**
   - Import the `Kaptain-Planet-API.postman_collection.json`
   - Set environment variables in Postman

2. **Test Authentication**
   ```
   POST {{base_url}}/api/auth/register
   Body: { "name": "Test User", "email": "test@example.com", "password": "password123" }
   ```

3. **Test Blog Creation**
   ```
   POST {{base_url}}/api/admin/blogs
   Headers: Authorization: Bearer {{token}}
   Body: FormData with blog details
   ```

### Automated Testing

```bash
# Run all tests
npm test

# Run specific test suite
npm test -- --grep "Authentication"

# Run with coverage
npm run test:coverage
```

---

## ⚠️ Error Handling

The API uses a consistent error response format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### Common HTTP Status Codes

| Code | Meaning | Typical Response |
|------|---------|------------------|
| 200 | OK | Success response |
| 201 | Created | Resource created |
| 400 | Bad Request | Validation errors |
| 401 | Unauthorized | Invalid/missing token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource |
| 422 | Unprocessable Entity | Semantic errors |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

---

## 🛡 Security Features

### 1. **Authentication & Authorization**
- JWT tokens with expiration
- Role-based access control
- Secure password hashing (bcrypt)

### 2. **Input Validation**
- Request body validation for all endpoints
- File type and size validation
- SQL injection prevention

### 3. **Rate Limiting**
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});
```

### 4. **Security Headers (Helmet.js)**
- Content Security Policy
- XSS Protection
- No Sniff MIME type
- Hide Powered-By header

### 5. **CORS Configuration**
```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
```

### 6. **File Upload Security**
- File type validation (images only)
- File size limits
- Virus scanning (if integrated)
- Secure Cloudinary uploads

---

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**
```bash
git checkout -b feature/amazing-feature
```
3. **Commit your changes**
```bash
git commit -m 'Add some amazing feature'
```
4. **Push to the branch**
```bash
git push origin feature/amazing-feature
```
5. **Open a Pull Request**

### Development Guidelines
- Follow existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation
- Ensure no security vulnerabilities

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Support

For support, email support@kaptainplanet.com or join our [Discord community](https://discord.gg/kaptainplanet).

## 🙏 Acknowledgments

- [Express.js](https://expressjs.com/) team
- [MongoDB](https://www.mongodb.com/) team
- [Cloudinary](https://cloudinary.com/) for image hosting
- All contributors and testers

---

## 📊 Project Status

**Current Version:** v1.0.0  
**Last Updated:** January 2024  
**Active Development:** Yes  

### ✅ Completed Features
- [x] User authentication system
- [x] Role-based authorization
- [x] Blog management system
- [x] Project management system
- [x] Comment & reply system
- [x] Image upload with Cloudinary
- [x] Pagination and search
- [x] Input validation
- [x] Error handling
- [x] API documentation

### 🔄 In Progress
- [ ] Real-time notifications
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] WebSocket support
- [ ] GraphQL API

### 📋 Planned Features
- [ ] Social sharing
- [ ] Newsletter system
- [ ] Multi-language support
- [ ] API rate limiting dashboard
- [ ] Webhooks
- [ ] API versioning

---

**Made with ❤️ for a greener planet**

*Kaptain Planet Backend - Empowering environmental initiatives through technology*