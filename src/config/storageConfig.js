// Storage Configuration for CaribSell1 Elite Ads
// Updated to support multiple storage options: Cloudinary, Google Drive, and local uploads

export const storageConfig = {
  // Option 1: Cloudinary (Recommended for image hosting)
  cloudinary: {
    enabled: true,
    cloudName: 'caribsell1', // Hardcoded for reliability
    uploadPreset: 'caribsell1_ads', // Hardcoded for reliability
    folder: 'caribsell1/banners'
  },

  // Option 2: Google Drive Links (Alternative method)
  googleDrive: {
    enabled: true,
    description: 'Provide Google Drive link to your banner image'
  },

  // Option 3: Local Image Upload (For brand logos and additional images)
  local: {
    enabled: true,
    maxFileSize: 5 * 1024 * 1024, // 5MB for logos and additional images
    allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
    folder: 'brand-assets'
  }
};

// Helper function to get active storage provider
export const getActiveStorageProvider = () => {
  if (storageConfig.cloudinary.enabled) return 'cloudinary';
  if (storageConfig.googleDrive.enabled) return 'googleDrive';
  if (storageConfig.local.enabled) return 'local';
  return 'none';
};

// File validation settings
export const fileValidation = {
  maxSize: 10 * 1024 * 1024, // 10MB for banners, 5MB for logos
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
  requiredDimensions: {
    width: 1440,
    height: 705
  }
}; 