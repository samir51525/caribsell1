// External Storage Service for CaribSell1 Elite Ads
// Updated to support multiple storage options: Cloudinary, Google Drive, and local uploads
import { storageConfig, fileValidation, getActiveStorageProvider } from '../config/storageConfig';

class StorageService {
  constructor() {
    // Use configuration from storageConfig
    this.config = storageConfig;
    
    // Validate Cloudinary configuration
    if (this.config.cloudinary.enabled) {
      this.validateCloudinaryConfig();
    }
    
    console.log('✅ Storage service initialized with:', getActiveStorageProvider());
    console.log('☁️ Cloudinary config:', {
      cloudName: this.config.cloudinary.cloudName,
      uploadPreset: this.config.cloudinary.uploadPreset,
      enabled: this.config.cloudinary.enabled
    });
  }

  // Validate Cloudinary configuration
  validateCloudinaryConfig() {
    const { cloudName, uploadPreset } = this.config.cloudinary;
    
    if (!cloudName || !uploadPreset) {
      console.warn('Cloudinary configuration incomplete. Missing cloudName or uploadPreset.');
      throw new Error('Cloudinary configuration incomplete. Please check your configuration.');
    }
    
    console.log('✅ Cloudinary configuration validated successfully');
    console.log('📋 Cloudinary settings:', { cloudName, uploadPreset });
  }

  // Validate Google Drive link
  validateGoogleDriveLink(link) {
    if (!link) {
      throw new Error('Google Drive link is required');
    }
    
    // Basic validation for Google Drive links
    if (!link.includes('drive.google.com') && !link.includes('docs.google.com')) {
      throw new Error('Please provide a valid Google Drive link');
    }
    
    return true;
  }

  // Handle Google Drive link (no actual upload needed)
  async handleGoogleDriveLink(link, description = 'Banner Image') {
    try {
      this.validateGoogleDriveLink(link);
      
      return {
        url: link,
        filename: description,
        type: 'google-drive-link',
        message: 'Google Drive link validated successfully'
      };
    } catch (error) {
      console.error('Google Drive link validation error:', error);
      throw new Error(`Google Drive link error: ${error.message}`);
    }
  }

  // Upload file to external storage (banner images)
  async uploadFile(file, folder = 'banners') {
    try {
      // Validate file first
      this.validateFile(file);
      
      if (this.config.cloudinary.enabled) {
        return await this.uploadToCloudinary(file, folder);
      }
      
      if (this.config.local.enabled) {
        return this.handleLocalUpload(file, folder);
      }
      
      throw new Error('No storage provider configured');
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  // Handle local file upload (for brand logos and additional images)
  async handleLocalUpload(file, folder) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Create a data URL for the file
        const dataUrl = reader.result;
        
        // Store file info in localStorage
        const fileInfo = {
          url: dataUrl,
          filename: file.name,
          size: file.size,
          type: file.type,
          folder: folder,
          uploadedAt: new Date().toISOString()
        };
        
        // Store file info in localStorage
        const storedFiles = JSON.parse(localStorage.getItem('caribsell1_files') || '[]');
        storedFiles.push(fileInfo);
        localStorage.setItem('caribsell1_files', JSON.stringify(storedFiles));
        
        resolve({
          url: dataUrl,
          filename: file.name,
          message: 'File uploaded successfully (local storage)'
        });
      };
      reader.readAsDataURL(file);
    });
  }

  // Upload to Cloudinary
  async uploadToCloudinary(file, folder) {
    const { cloudName, uploadPreset } = this.config.cloudinary;
    
    if (!cloudName || !uploadPreset) {
      throw new Error('Cloudinary configuration incomplete. Missing cloudName or uploadPreset.');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);
    formData.append('folder', folder);
    formData.append('public_id', `caribsell1_${Date.now()}_${file.name.replace(/\.[^/.]+$/, '')}`);

    try {
      console.log('🚀 Starting Cloudinary upload with config:', {
        cloudName,
        uploadPreset,
        folder,
        fileName: file.name,
        fileSize: `${(file.size / 1024 / 1024).toFixed(2)} MB`
      });

      // Use unsigned upload (no API key required)
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: 'POST',
          body: formData
        }
      );

      console.log('📡 Cloudinary response status:', response.status);

      if (!response.ok) {
        let errorMessage = 'Unknown error';
        try {
          const errorData = await response.json();
          console.error('❌ Cloudinary upload error response:', errorData);
          errorMessage = errorData.error?.message || errorData.message || 'Upload failed';
        } catch (parseError) {
          console.error('❌ Could not parse error response:', parseError);
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(`Cloudinary upload failed: ${errorMessage}`);
      }

      const result = await response.json();
      console.log('✅ Cloudinary upload successful:', result);
      
      return {
        url: result.secure_url,
        filename: file.name,
        publicId: result.public_id,
        message: 'File uploaded to Cloudinary successfully'
      };
    } catch (error) {
      console.error('❌ Cloudinary upload error:', error);
      
      // Check for specific error types
      if (error.message.includes('upload_preset')) {
        throw new Error('Cloudinary upload preset not found. Please create the upload preset "caribsell1_ads" in your Cloudinary dashboard.');
      } else if (error.message.includes('cloud_name')) {
        throw new Error('Invalid Cloudinary cloud name. Please check your configuration.');
      } else if (error.message.includes('CORS')) {
        throw new Error('CORS error. Please check your Cloudinary CORS settings.');
      } else if (error.message.includes('API key')) {
        throw new Error('Cloudinary upload preset issue. Please ensure the preset "caribsell1_ads" is set to "Unsigned" mode.');
      } else {
        throw new Error(`Cloudinary upload failed: ${error.message}`);
      }
    }
  }

  // Get uploaded files
  getUploadedFiles() {
    try {
      return JSON.parse(localStorage.getItem('caribsell1_files') || '[]');
    } catch (error) {
      console.error('Error getting uploaded files:', error);
      return [];
    }
  }

  // Validate file
  validateFile(file) {
    if (file.size > fileValidation.maxSize) {
      throw new Error(`File size must be less than ${fileValidation.maxSize / (1024 * 1024)}MB`);
    }
    
    if (!fileValidation.allowedTypes.includes(file.type)) {
      throw new Error('File type not supported. Please use JPEG, PNG, or GIF files.');
    }
    
    return true;
  }

  // Get storage provider info
  getStorageInfo() {
    try {
      const activeProvider = getActiveStorageProvider();
      return {
        provider: activeProvider,
        config: this.config[activeProvider],
        isProduction: import.meta.env.VITE_APP_ENV === 'production'
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return {
        provider: 'unknown',
        config: {},
        isProduction: false
      };
    }
  }
}

// Create and export a singleton instance
const storageService = new StorageService();
export default storageService; 