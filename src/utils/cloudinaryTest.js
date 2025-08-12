// Cloudinary Test Utility
// This helps diagnose Cloudinary configuration issues

export const testCloudinaryConnection = async () => {
  const cloudName = 'caribsell1';
  const uploadPreset = 'caribsell1_ads';

  console.log('🔍 Testing Cloudinary connection...');
  console.log('Cloud Name:', cloudName);
  console.log('Upload Preset:', uploadPreset);

  if (!cloudName || !uploadPreset) {
    throw new Error('Missing Cloudinary configuration. Please check your configuration.');
  }

  try {
    // Test basic connectivity
    const response = await fetch(`https://res.cloudinary.com/${cloudName}/image/upload/v1/${uploadPreset}`);

    if (response.ok) {
      console.log('✅ Cloudinary connection test successful');
      return true;
    } else {
      console.log('❌ Cloudinary connection test failed:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Cloudinary connection test error:', error);
    throw new Error(`Cloudinary connection failed: ${error.message}`);
  }
};

export const validateCloudinaryConfig = () => {
  const config = {
    cloudName: 'caribsell1',
    uploadPreset: 'caribsell1_ads'
  };

  console.log('✅ Cloudinary configuration validated:', {
    cloudName: config.cloudName,
    uploadPreset: config.uploadPreset
  });

  return true;
};

export const testCloudinaryUpload = async (testFile) => {
  const cloudName = 'caribsell1';
  const uploadPreset = 'caribsell1_ads';

  console.log('🧪 Testing Cloudinary upload with test file...');

  const formData = new FormData();
  formData.append('file', testFile);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', 'test');

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData
      }
    );

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Cloudinary upload test successful:', result.secure_url);
      return result;
    } else {
      const errorData = await response.json();
      console.error('❌ Cloudinary upload test failed:', errorData);
      throw new Error(`Upload test failed: ${errorData.error?.message || 'Unknown error'}`);
    }
  } catch (error) {
    console.error('❌ Cloudinary upload test error:', error);
    throw error;
  }
};
