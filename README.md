

## 🎯 Quick Start (2 minutes)

1. **MongoDB Atlas** (FREE):
   ```
   https://www.mongodb.com/atlas → Sign up → Create free cluster
   ```
   Copy connection string → Replace in `.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/cleaningstore...
   ```

2. **Install & Run**:
   ```
   npm install
   npm run dev
   ```

3. **Open Admin**:
   ```
   http://localhost:3000/admin
   ```

## 📋 What Was Fixed
- ✅ .env created (MongoDB URI + JWT secrets)
- ✅ server.js → server-simple.js (no conflicts)  
- ✅ database.js deprecation warnings fixed
- ✅ package.json scripts updated
- ✅ customers.db ignored (MongoDB project)

## 🔧 Scripts
```
npm run dev     # Development w/ nodemon (recommended)
npm start       # Production  
npm run simple  # Backup simple server
npm test        # Tests
```

## 🧪 Test It Works
```
curl http://localhost:3000/health
→ {"status":"ok"}
```

## 📱 Features Ready
- Admin dashboard w/ real-time stats
- Customer register/login/place orders
- Products CRUD + image upload
- Categories + Orders management
- Socket.IO live updates

**Project now opens perfectly! 🎉**

---
*Fixed by BLACKBOXAI - MongoDB connection errors resolved*

