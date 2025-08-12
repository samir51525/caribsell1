# CaribSell1 Elite Ads Registration Platform

A modern, full-featured advertising registration platform built with React, Firebase, and Tailwind CSS. This application allows businesses to register for Elite Ads on the CaribSell1 platform with comprehensive admin management capabilities.

## 🚀 Features

### For Business Owners
- **Ad Registration Form**: Complete form with contact information, ad package selection, and banner upload
- **Four Elite Ad Packages**:
  - Elite – $200 XCD (Still Graphic)
  - Elite + Link – $275 XCD (Still Graphic with website link)
  - Elite + Motion – $300 XCD (Motion banner for extra visibility)
  - Elite + Motion + Link – $375 XCD (Motion with website link)
- **Banner Creation Plans**:
  - Plan A: We create your banner based on your website theme
  - Plan B: You provide your own banner design (1440px × 705px)
- **File Upload**: Drag & drop banner media upload with Firebase Storage
- **Personal Dashboard**: View, manage, and track all your ads
- **User Authentication**: Secure login/registration system

### For Administrators
- **Admin Panel**: Comprehensive management interface
- **Ad Management**: Review, approve, reject, and delete ad submissions
- **User Management**: View all registered business owners
- **Statistics Dashboard**: Real-time metrics and revenue tracking
- **Admin Credentials**: Email: admin24@caribsell1.com, Password: admin24elite

## 🛠️ Technology Stack

- **Frontend**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase (Firestore, Authentication, Storage)
- **Form Handling**: React Hook Form
- **File Upload**: React Dropzone
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Routing**: React Router DOM

## 📦 Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd caribsell1-elite-ads
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to `http://localhost:3000`

## 🔧 Configuration

### Firebase Setup

The application is already configured with your Firebase credentials in `src/firebase.js`:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDOgwE6JYRp7L4vzZhQTbN8qVeAuJ0vg8I",
  authDomain: "crabsell1.firebaseapp.com",
  projectId: "crabsell1",
  storageBucket: "crabsell1.firebasestorage.app",
  messagingSenderId: "699006129738",
  appId: "1:699006129738:web:9cce7d338903985418f8b3",
  measurementId: "G-64XGRY923N"
};
```

### External Storage Configuration

Since Firebase Storage is not available, the application uses external storage for banner uploads. Configure your preferred storage provider in `src/config/storageConfig.js`:

#### Option 1: Cloudinary (Recommended)
```javascript
cloudinary: {
  enabled: true,
  cloudName: 'your-cloud-name',
  uploadPreset: 'caribsell1_ads',
  apiKey: 'your-api-key',
  folder: 'caribsell1/banners'
}
```

#### Option 2: AWS S3
```javascript
s3: {
  enabled: true,
  bucket: 'your-bucket-name',
  region: 'us-east-1',
  accessKeyId: 'your-access-key',
  secretAccessKey: 'your-secret-key',
  folder: 'banners'
}
```

#### Option 3: Local Storage (Development)
```javascript
local: {
  enabled: true, // Currently active for development
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'video/mp4', 'video/mov', 'video/avi']
}
```

#### Option 4: Custom Upload Endpoint
```javascript
custom: {
  enabled: true,
  uploadUrl: 'https://your-server.com/upload',
  headers: {
    'Authorization': 'Bearer your-token'
  }
}
```

**Note**: Currently using local storage for development. For production, configure one of the external storage providers above.

## 📱 Usage

### For Business Owners

1. **Register an Ad**:
   - Visit the homepage
   - Fill out the contact information
   - Select your preferred ad package
   - Choose a banner creation plan
   - Upload your banner media (if applicable)
   - Provide website link (if package includes it)
   - Set your preferred start date
   - Submit the form

2. **Create Account**:
   - Click "Sign In" in the header
   - Switch to "Create Account" mode
   - Fill out your business information
   - Create your account

3. **Access Dashboard**:
   - Sign in to your account
   - View all your ads and their status
   - Track expiration dates
   - Create new ads

### For Administrators

1. **Access Admin Panel**:
   - Sign in with admin credentials:
     - Email: admin24@caribsell1.com
     - Password: admin24elite
   - Click "Admin Panel" in the header

2. **Manage Ads**:
   - View all ad submissions
   - Approve or reject pending ads
   - View detailed ad information
   - Delete ads if necessary

3. **View Statistics**:
   - Total ads, pending ads, active ads
   - User count and revenue tracking
   - User management

## 🗂️ Project Structure

```
src/
├── components/
│   ├── AdminPanel.jsx      # Admin management interface
│   ├── Dashboard.jsx       # Business owner dashboard
│   ├── Header.jsx          # Navigation header
│   ├── LoadingSpinner.jsx  # Loading component
│   ├── LoginForm.jsx       # Authentication forms
│   └── RegistrationForm.jsx # Main ad registration form
├── firebase.js             # Firebase configuration
├── App.jsx                 # Main application component
├── main.jsx               # Application entry point
└── index.css              # Global styles and Tailwind imports
```

## 🔒 Security Features

- **Firebase Authentication**: Secure user login and registration
- **Role-based Access**: Admin panel restricted to admin users
- **Form Validation**: Comprehensive client-side validation
- **File Upload Security**: Secure file upload to Firebase Storage
- **Data Protection**: All sensitive data stored securely in Firestore

## 📊 Data Models

### Ad Submission
```javascript
{
  fullName: string,
  businessName: string,
  email: string,
  phone: string,
  adTitle: string,
  selectedPackage: string,
  selectedPlan: string,
  bannerUrl: string,
  websiteLink: string,
  startDate: string,
  additionalNotes: string,
  status: 'pending' | 'active' | 'rejected',
  price: number,
  createdAt: timestamp,
  expiresAt: timestamp
}
```

### User Profile
```javascript
{
  fullName: string,
  businessName: string,
  email: string,
  phone: string,
  userType: 'business_owner',
  createdAt: timestamp
}
```

## 🚀 Deployment

To deploy the application:

1. **Build for production**:
   ```bash
   npm run build
   ```

2. **Deploy to your preferred hosting service**:
   - Firebase Hosting
   - Vercel
   - Netlify
   - AWS S3 + CloudFront

## 🔧 Customization

### Styling
- Modify `tailwind.config.js` for theme customization
- Update `src/index.css` for custom component styles
- Caribbean color scheme can be adjusted in the Tailwind config

### Features
- Add new ad packages in `RegistrationForm.jsx`
- Modify banner plans in the same component
- Extend admin functionality in `AdminPanel.jsx`

## 📞 Support

For technical support or questions:
- Email: support@caribsell1.com
- Phone: +1 (XXX) XXX-XXXX

## 📄 License

This project is licensed under the MIT License.

---

**CaribSell1 Elite Ads** - Where your brand gets seen! 🌟 