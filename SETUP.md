# Product Upload App - Setup Guide

This guide will help you set up the Product Upload App for your interview task.

## Quick Start

### 1. Environment Setup

1. **Install Node.js** (v16 or higher)
2. **Install Expo CLI**:
   ```bash
   npm install -g @expo/cli
   ```

### 2. Project Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create environment file**:
   ```bash
   cp env.example .env
   ```

### 3. Firebase Setup

1. **Create Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Create a project"
   - Follow the setup wizard

2. **Enable Authentication**:
   - In Firebase Console, go to "Authentication"
   - Click "Get started"
   - Go to "Sign-in method" tab
   - Enable "Email/Password" provider

3. **Create Firestore Database**:
   - Go to "Firestore Database"
   - Click "Create database"
   - Choose "Start in test mode" (for development)
   - Select a location

4. **Get Firebase Config**:
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps"
   - Click "Add app" → Web app
   - Copy the config object

5. **Update .env file**:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
   ```

### 4. Cloudinary Setup

1. **Create Cloudinary Account**:
   - Go to [Cloudinary](https://cloudinary.com/)
   - Sign up for a free account

2. **Get Cloudinary Config**:
   - Go to Dashboard
   - Copy your "Cloud name"
   - Go to Settings → Upload
   - Create an "Upload preset" (unsigned)

3. **Update .env file**:
   ```env
   EXPO_PUBLIC_CLOUDINARY_URL=https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/upload
   EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
   EXPO_PUBLIC_CLOUDINARY_API_KEY=your-api-key
   EXPO_PUBLIC_CLOUDINARY_API_SECRET=your-api-secret
   ```

### 5. Run the App

1. **Start the development server**:
   ```bash
   npm start
   ```

2. **Run on your device**:
   - Install Expo Go app on your phone
   - Scan the QR code from the terminal
   - Or run on simulator:
     ```bash
     npm run ios    # for iOS
     npm run android # for Android
     ```

## Features Overview

### ✅ Completed Features

1. **Authentication System**
   - Email/password sign-in and sign-up
   - Secure user session management
   - Automatic authentication state handling

2. **Product Management**
   - Upload up to 5 products with images
   - Real-time product count tracking
   - Product editing and deletion
   - Advanced search and filtering

3. **Image Handling**
   - Camera and photo library integration
   - Cloudinary cloud storage
   - Image compression and optimization
   - Upload progress tracking

4. **Modern UI/UX**
   - Beautiful, responsive design
   - Smooth animations and transitions
   - Loading states and error handling
   - Intuitive navigation

5. **State Management**
   - Redux Toolkit for predictable state
   - Redux Persist for offline data
   - Async thunks for API calls
   - Comprehensive error handling

6. **Advanced Features**
   - Product limit notifications
   - Grid/list view toggle
   - Real-time search
   - Pull-to-refresh
   - Form validation

## App Structure

```
📱 Product Upload App
├── 🔐 Authentication (Firebase Auth)
├── 📦 Product Management
│   ├── ➕ Add Product (Camera/Gallery)
│   ├── 📋 Product List (Grid/List View)
│   ├── 🔍 Search & Filter
│   └── ✏️ Edit/Delete Products
├── 👤 User Profile
├── 🔔 Notifications (5-product limit)
└── 💾 Offline Support (Redux Persist)
```

## Key Technical Features

### 🏗️ Architecture
- **React Native** with Expo
- **TypeScript** for type safety
- **Redux Toolkit** for state management
- **Firebase** for backend services
- **Cloudinary** for image storage

### 🎨 UI/UX
- **NativeWind** (Tailwind CSS)
- **React Navigation** for navigation
- **Linear Gradients** for modern look
- **Custom Components** for consistency
- **Responsive Design** for all devices

### 🔧 Development
- **Hot Reload** for fast development
- **TypeScript** for better code quality
- **ESLint** for code linting
- **Modular Architecture** for maintainability

## Testing the App

1. **Sign Up** with a new account
2. **Add Products** using camera or gallery
3. **Test the 5-product limit** notification
4. **Search and filter** products
5. **Edit and delete** products
6. **Test offline** functionality

## Production Deployment

### For App Stores

1. **Configure app.json**:
   ```json
   {
     "expo": {
       "name": "Product Upload App",
       "slug": "product-upload-app",
       "version": "1.0.0",
       "platforms": ["ios", "android"]
     }
   }
   ```

2. **Build for production**:
   ```bash
   expo build:ios
   expo build:android
   ```

3. **Submit to stores**:
   - Follow Expo's deployment guide
   - Or use EAS Build for modern deployment

## Troubleshooting

### Common Issues

1. **Firebase connection errors**:
   - Check your Firebase config in `.env`
   - Ensure Firestore rules allow read/write
   - Verify authentication is enabled

2. **Cloudinary upload failures**:
   - Check your Cloudinary config
   - Verify upload preset is unsigned
   - Check network connectivity

3. **Image picker not working**:
   - Grant camera/photo permissions
   - Check device permissions in settings

4. **App crashes on startup**:
   - Clear Expo cache: `expo start -c`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

## Support

If you encounter any issues:

1. Check the troubleshooting section
2. Review the Firebase and Cloudinary documentation
3. Check the Expo documentation for React Native issues
4. Open an issue in the repository

---

**Good luck with your interview! 🚀**

This app demonstrates modern React Native development with:
- Clean architecture
- Type safety
- State management
- API integration
- Modern UI/UX
- Error handling
- Performance optimization
