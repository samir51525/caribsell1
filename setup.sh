#!/bin/bash

echo "🚀 CaribSell1 Elite Ads Setup Script"
echo "====================================="

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOL
# Cloudinary Configuration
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
EOL
    echo "✅ .env file created successfully!"
else
    echo "✅ .env file already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🎉 Setup complete! Next steps:"
echo "1. Ensure your Cloudinary upload preset 'caribsell1_ads' is configured"
echo "2. Start the development server: npm run dev"
echo "3. Test the application functionality"
echo ""
echo "📚 For detailed setup instructions, see SETUP_INSTRUCTIONS.md"
