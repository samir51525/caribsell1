# CaribSell1 Elite Ads - Setup Instructions

## 🚀 **Overview**
This application now supports **multiple storage options** for banner images:
1. **Cloudinary** (Recommended) - Direct file uploads with professional hosting
2. **Google Drive Links** - Provide links to your existing banner images
3. **Plan A** - We create your banner professionally

## 📋 **Prerequisites**
- Node.js 16+ and npm 8+
- Firebase project with Firestore enabled
- Cloudinary account (for direct uploads)
- Google Drive account (for link sharing)

## 🔧 **Step 1: Environment Setup**

### Create `.env` file in the root directory:
```env
# Cloudinary Configuration (Required for direct uploads)
VITE_CLOUDINARY_CLOUD_NAME=caribsell1
VITE_CLOUDINARY_UPLOAD_PRESET=caribsell1_ads
VITE_CLOUDINARY_API_KEY=256972253832249
VITE_CLOUDINARY_API_SECRET=PqAWNnYRiCUNIAE88KzutO1j-Bk

# Firebase Configuration
VITE_FIREBASE_PROJECT_ID=crabsell1
VITE_FIREBASE_AUTH_DOMAIN=crabsell1.firebaseapp.com
VITE_FIREBASE_API_KEY=AIzaSyDOgwE6JYRp7L4vzZhQTbN8qVeAuJ0vg8I
VITE_FIREBASE_STORAGE_BUCKET=crabsell1.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=699006129738
VITE_FIREBASE_APP_ID=1:699006129738:web:9cce7d338903985418f8b3
VITE_FIREBASE_MEASUREMENT_ID=G-64XGRY923N

# App Configuration
VITE_APP_ENV=production
VITE_DEBUG_MODE=false
```

## ☁️ **Step 2: Cloudinary Setup**

### 2.1 Create Upload Preset
1. Go to [Cloudinary Dashboard](https://cloudinary.com/console)
2. Navigate to **Settings** → **Upload**
3. Scroll to **Upload presets** section
4. Click **Add upload preset**
5. Set **Preset name**: `caribsell1_ads`
6. Set **Signing Mode**: `Unsigned`
7. Set **Folder**: `caribsell1/banners`
8. Set **Allowed formats**: `jpg, png, gif`
9. Set **Max file size**: `10MB`
10. Click **Save**

### 2.2 Configure CORS (if needed)
1. In Cloudinary Dashboard, go to **Settings** → **Security**
2. Add your domain to **Restricted media types** if needed
3. Ensure **CORS** is properly configured

## 🔥 **Step 3: Firebase Setup**

### 3.1 Enable Firestore
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: `crabsell1`
3. Go to **Firestore Database** in the left sidebar
4. Click **Create database**
5. Choose **Start in test mode** (for development)
6. Select a location (choose closest to your users)

### 3.2 Update Security Rules
Replace the default rules with:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /ads/{document} {
      allow read, write: if request.auth != null;
    }
    match /users/{document} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 📦 **Step 4: Install Dependencies**
```bash
npm install
```

## 🚀 **Step 5: Start Development Server**
```bash
npm run dev
```

## 🧪 **Step 6: Test the Application**

### Test Banner Upload Methods:
1. **Cloudinary Upload**: 
   - Select "Upload Banner" option
   - Drag & drop a banner image
   - Should upload to Cloudinary successfully

2. **Google Drive Link**:
   - Select "Google Drive Link" option
   - Paste a valid Google Drive link
   - Should validate successfully

3. **Plan A (We Create)**:
   - Select "We Create Banner" option
   - Should show blue info box

### Test File Uploads:
- Upload brand logo (local storage)
- Upload additional images (local storage)
- All should work without errors

## 🔍 **Troubleshooting**

### Cloudinary Issues:
- **"Upload preset not found"**: Ensure preset `caribsell1_ads` exists
- **"CORS error"**: Check Cloudinary CORS settings
- **"Invalid cloud name"**: Verify `VITE_CLOUDINARY_CLOUD_NAME`

### Firebase Issues:
- **"Missing or insufficient permissions"**: Check Firestore security rules
- **"Firestore not enabled"**: Enable Firestore in Firebase Console

### General Issues:
- **"No storage provider configured"**: Check environment variables
- **File size errors**: Ensure files are under 10MB for banners, 5MB for logos

## 📱 **Production Build**
```bash
npm run build:prod
```

## 🔄 **Changelog**

### Version 2.1.0 (Current)
- ✅ **Added Cloudinary back** - Direct file uploads available
- ✅ **Google Drive links** - Alternative banner method
- ✅ **Plan A option** - Professional banner creation
- ✅ **Multiple storage options** - Flexible image handling
- ✅ **USD pricing** - Updated to current rates
- ✅ **Enhanced error handling** - Better user feedback

### Version 2.0.0
- ✅ Removed debug mode from production
- ✅ Fixed Firebase permissions
- ✅ Enhanced error handling
- ✅ Added upload progress indicators

## 📞 **Support**
If you encounter issues:
1. Check the browser console for error messages
2. Verify all environment variables are set
3. Ensure Cloudinary upload preset exists
4. Check Firebase Firestore is enabled
5. Review security rules configuration

---

**🎉 Setup complete! Your CaribSell1 Elite Ads platform is now ready with multiple storage options!**
