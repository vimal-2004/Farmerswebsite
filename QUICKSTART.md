# Quick Start Guide - Farmers Marketplace Platform

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Create Environment File
Copy `.env.example` to `.env` in the backend directory:
```bash
cp .env.example .env
```

Update the MongoDB URI if needed (default uses local MongoDB).

### Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### Step 4: Start MongoDB
Make sure MongoDB is running:
- **Local MongoDB**: Run `mongod`
- **MongoDB Atlas**: Update `MONGODB_URI` in `.env` with your connection string

### Step 5: Start the Backend
```bash
cd backend
npm run dev
```
✅ Backend runs on **http://localhost:5000**

### Step 6: Start the Frontend
```bash
cd frontend
npm run dev
```
✅ Frontend runs on **http://localhost:3000**

## 📱 Test the Application

1. **Open your browser**: http://localhost:3000
2. **Register**: Create a farmer or buyer account
3. **For Farmers**: 
   - Click "List Product"
   - Add product details
   - Get AI price suggestions
4. **For Buyers**:
   - Browse Marketplace
   - View products
   - Place orders

## 🎯 Key Features to Try

### AI Pricing (Farmers Only)
1. Go to "List Product"
2. Fill in category and price
3. Click "Get AI Price Insights"
4. See suggested price and demand score

### Marketplace
- Filter by category
- Search products
- Filter by organic
- View product details

### Dashboard
- View analytics
- Track orders
- Monitor sales/purchases

## ⚠️ Common Issues

### MongoDB Connection Error
**Problem**: `MongoNetworkError: connect ECONNREFUSED`

**Solution**: 
- Make sure MongoDB is running
- Check `MONGODB_URI` in `.env`

### Port Already in Use
**Problem**: `Error: listen EADDRINUSE: address already in use`

**Solution**:
```bash
# Find and kill the process using the port
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

### npm install Errors
**Problem**: Permission errors or incomplete installation

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

## 📞 Need Help?

Check the full README.md for detailed documentation.

## 🎉 You're Ready!

Your farmers marketplace platform is now running. Start exploring!
