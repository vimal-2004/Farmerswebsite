# 🚀 FarmConnect - Installation & Setup Guide

Complete step-by-step instructions to set up the Farmers Marketplace Platform on your local machine.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
1. **Node.js** (v16.0.0 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **npm** (comes with Node.js)
   - Verify: `npm --version`

3. **MongoDB** (v4.4 or higher)
   - **Option A - Local Installation:**
     - Download: https://www.mongodb.com/try/download/community
     - Follow installation guide for your OS
   - **Option B - MongoDB Atlas (Cloud):**
     - Sign up: https://www.mongodb.com/cloud/atlas
     - Free tier available

4. **Git** (for cloning repository)
   - Download: https://git-scm.com/downloads

### Recommended
- **VS Code** or any code editor
- **Postman** (for API testing)
- **Chrome/Edge browser** (for Web Speech API support)

---

## 📥 Step 1: Clone the Repository

```bash
# Clone the repository
git clone <your-repository-url>

# Navigate to project directory
cd farmers
```

---

## 🗄️ Step 2: MongoDB Setup

### Option A: Local MongoDB

1. **Install MongoDB Community Edition**
   - Windows: Run installer, enable "Install MongoDB as a Service"
   - Mac: `brew install mongodb-community`
   - Linux: Follow official docs

2. **Start MongoDB Service**
   ```bash
   # Windows (run as Administrator)
   net start MongoDB

   # Mac
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod
   ```

3. **Verify MongoDB is Running**
   ```bash
   # Should show MongoDB shell
   mongosh
   ```

### Option B: MongoDB Atlas (Cloud)

1. **Create Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free account

2. **Create Cluster**
   - Click "Build a Cluster"
   - Choose FREE tier (M0)
   - Select cloud provider and region
   - Click "Create Cluster" (takes 3-5 minutes)

3. **Configure Access**
   - **Database Access:**
     - Click "Database Access" in left menu
     - Click "Add New Database User"
     - Choose "Password" authentication
     - Username: `farmuser` (or your choice)
     - Password: Generate secure password
     - User Privileges: "Read and write to any database"
     - Click "Add User"

   - **Network Access:**
     - Click "Network Access" in left menu
     - Click "Add IP Address"
     - Click "Allow Access from Anywhere" (0.0.0.0/0)
     - Click "Confirm"

4. **Get Connection String**
   - Go back to "Clusters"
   - Click "Connect" button
   - Choose "Connect your application"
   - Copy connection string (looks like):
     ```
     mongodb+srv://farmuser:<password>@cluster0.xxxxx.mongodb.net/
     ```
   - Replace `<password>` with your actual password
   - Add database name at end: `farmers_marketplace`

---

## ⚙️ Step 3: Backend Setup

1. **Navigate to Backend Directory**
   ```bash
   cd backend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Create Environment File**
   Create a new file named `.env` in the `backend` directory:

   ```bash
   # For Windows
   type nul > .env

   # For Mac/Linux
   touch .env
   ```

4. **Configure Environment Variables**
   Open `.env` file and add:

   **For Local MongoDB:**
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/farmers_marketplace
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=30d
   NODE_ENV=development
   ```

   **For MongoDB Atlas:**
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://farmuser:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/farmers_marketplace?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   JWT_EXPIRE=30d
   NODE_ENV=development
   ```

   **Important:**
   - Replace `YOUR_PASSWORD` with your MongoDB Atlas password
   - Change `JWT_SECRET` to a random, secure string (at least 32 characters)
   - Keep `.env` file private (already in .gitignore)

5. **Create Uploads Directory**
   ```bash
   # For Windows
   mkdir uploads

   # For Mac/Linux
   mkdir -p uploads
   ```

6. **Verify Backend Package.json Scripts**
   Open `backend/package.json` and ensure these scripts exist:
   ```json
   {
     "scripts": {
       "start": "node server.js",
       "dev": "nodemon server.js"
     }
   }
   ```

---

## 🎨 Step 4: Frontend Setup

1. **Open New Terminal** (keep backend terminal open)

2. **Navigate to Frontend Directory**
   ```bash
   # From project root
   cd frontend
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Create Environment File**
   Create `.env` file in the `frontend` directory:

   ```bash
   # For Windows
   type nul > .env

   # For Mac/Linux
   touch .env
   ```

5. **Configure Frontend Environment**
   Open `.env` and add:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

---

## 🚀 Step 5: Run the Application

### Start Backend Server

1. **Open Terminal 1**
   ```bash
   cd backend
   npm run dev
   ```

2. **Expected Output:**
   ```
   Server running on port 5000
   MongoDB Connected: localhost
   ```

   If you see errors:
   - MongoDB not running: Start MongoDB service
   - Port 5000 in use: Change PORT in `.env` to 5001
   - Connection errors: Check MONGO_URI in `.env`

### Start Frontend Development Server

1. **Open Terminal 2**
   ```bash
   cd frontend
   npm run dev
   ```

2. **Expected Output:**
   ```
   VITE v5.0.8  ready in 500 ms

   ➜  Local:   http://localhost:3000/
   ➜  Network: use --host to expose
   ```

3. **Open Browser**
   - Navigate to: http://localhost:3000
   - You should see the FarmConnect homepage

---

## ✅ Step 6: Verify Installation

### Test Backend API

1. **Check Health Endpoint**
   Open browser or Postman:
   ```
   GET http://localhost:5000/api/products
   ```
   Should return empty array `{ "success": true, "products": [] }`

2. **Test MongoDB Connection**
   Backend terminal should show: "MongoDB Connected"

### Test Frontend

1. **Homepage** - Should load with navigation
2. **Register Page** - Go to `/register`
3. **Login Page** - Go to `/login`
4. **Marketplace** - Go to `/marketplace`

---

## 👤 Step 7: Create First Admin User

### Using MongoDB Compass or mongosh

1. **Connect to Database**
   ```bash
   mongosh "mongodb://localhost:27017/farmers_marketplace"
   ```

2. **Create Admin User**
   ```javascript
   use farmers_marketplace

   db.users.insertOne({
     name: "Admin User",
     email: "admin@farmconnect.com",
     password: "$2a$10$YourHashedPasswordHere", // Use bcrypt to hash "admin123"
     role: "admin",
     verificationStatus: "approved",
     district: "Central",
     state: "Maharashtra",
     language: "en",
     createdAt: new Date(),
     updatedAt: new Date()
   })
   ```

### Or Register Through UI

1. Go to http://localhost:3000/register
2. Fill in details:
   - Name: Admin User
   - Email: admin@farmconnect.com
   - Password: admin123
   - Role: Admin
   - District: Central
   - State: Maharashtra
   - Language: English

3. After registration, update role manually in database:
   ```javascript
   db.users.updateOne(
     { email: "admin@farmconnect.com" },
     { $set: { role: "admin", verificationStatus: "approved" } }
   )
   ```

---

## 🧪 Step 8: Test Key Features

### 1. User Registration
- Register as Farmer and Buyer
- Check verification status

### 2. Admin Panel
- Login as admin
- Go to `/admin`
- Verify pending users

### 3. Farmer Workflow
- Login as farmer (after verification)
- Create product at `/create-product`
- Test voice input feature
- View demand analytics at `/demand-analytics`

### 4. Buyer Workflow
- Login as buyer
- Browse marketplace
- Place order
- View orders

### 5. Language Support
- Click language selector in navbar
- Switch to Hindi/Tamil/Telugu/Kannada/Marathi
- Verify UI translates

---

## 🐛 Troubleshooting

### MongoDB Connection Failed

**Problem:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Solutions:**
1. Verify MongoDB is running:
   ```bash
   # Check status
   mongosh

   # Restart MongoDB
   # Windows
   net stop MongoDB
   net start MongoDB

   # Mac
   brew services restart mongodb-community

   # Linux
   sudo systemctl restart mongod
   ```

2. Check MONGO_URI in `.env` is correct
3. For Atlas: Verify IP whitelist includes 0.0.0.0/0

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solutions:**
1. **Change Port:**
   - Update `PORT=5001` in backend `.env`
   - Update `VITE_API_URL=http://localhost:5001` in frontend `.env`

2. **Kill Process:**
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F

   # Mac/Linux
   lsof -ti:5000 | xargs kill -9
   ```

### Frontend Not Connecting to Backend

**Problem:** Network errors, CORS issues

**Solutions:**
1. Verify backend is running on port 5000
2. Check `VITE_API_URL` in frontend `.env`
3. Clear browser cache
4. Check `axios.defaults.baseURL` in frontend code

### Voice Input Not Working

**Problem:** Microphone not detected

**Solutions:**
1. Use Chrome or Edge browser (best support)
2. Ensure HTTPS or localhost (http://localhost:3000)
3. Allow microphone permissions in browser
4. Check browser console for errors

### Module Not Found Errors

**Problem:** `Cannot find module 'express'`

**Solutions:**
1. Delete `node_modules` and `package-lock.json`:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. Verify you're in correct directory (backend or frontend)

### Build Errors

**Problem:** `npm run build` fails

**Solutions:**
1. Clear cache:
   ```bash
   npm cache clean --force
   ```

2. Update dependencies:
   ```bash
   npm update
   ```

3. Check Node.js version (must be v16+)

---

## 📦 Production Deployment

### Backend (Heroku Example)

1. **Install Heroku CLI**
2. **Login and Create App**
   ```bash
   heroku login
   heroku create farmconnect-api
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set MONGO_URI=your_atlas_connection_string
   heroku config:set JWT_SECRET=your_secret
   heroku config:set NODE_ENV=production
   ```

4. **Deploy**
   ```bash
   git subtree push --prefix backend heroku main
   ```

### Frontend (Vercel Example)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd frontend
   vercel
   ```

3. **Add Environment Variable**
   - In Vercel dashboard
   - Add `VITE_API_URL` = `https://farmconnect-api.herokuapp.com`

---

## 📚 Additional Resources

- **MongoDB Docs:** https://docs.mongodb.com/
- **Express.js Guide:** https://expressjs.com/
- **React Documentation:** https://react.dev/
- **Tailwind CSS:** https://tailwindcss.com/docs
- **Web Speech API:** https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API

---

## 💬 Get Help

If you encounter issues:

1. Check error messages carefully
2. Search GitHub issues
3. Review logs in terminal
4. Check browser console (F12)
5. Contact support or open issue

---

## ✨ Next Steps

After successful installation:

1. ✅ Create admin account
2. ✅ Register farmer and buyer test accounts
3. ✅ Create sample products
4. ✅ Test order workflow
5. ✅ Explore demand analytics
6. ✅ Test voice input features
7. ✅ Try different languages
8. 🚀 Start building!

---

**Happy Farming! 🌾**
