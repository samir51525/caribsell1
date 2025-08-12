import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import storageService from '../services/storageService';
import paymentService from '../services/paymentService';
import { useCurrency } from '../contexts/CurrencyContext';
import { Upload, Calendar, DollarSign, Link as LinkIcon, Image, FileText, Cloud, CreditCard } from 'lucide-react';
import { AD_PACKAGE_PRICES, ADDITIONAL_COSTS } from '../config/stripeConfig';
import PaymentForm from './PaymentForm';

const RegistrationForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bannerDriveLink, setBannerDriveLink] = useState('');
  const [brandLogo, setBrandLogo] = useState(null);
  const [additionalImages, setAdditionalImages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState('elite');
  const [selectedPlan, setSelectedPlan] = useState('plan-a');
  const [bannerUploadMethod, setBannerUploadMethod] = useState('plan-a'); // 'plan-a', 'google-drive'
  const [uploadProgress, setUploadProgress] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [currentStep, setCurrentStep] = useState('form'); // 'form', 'payment', 'success'
  const [formData, setFormData] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState(null);

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm();
  const websiteLink = watch('websiteLink');
  const { convertPrice, currentCurrency } = useCurrency();

  // Add test function to window for debugging
  React.useEffect(() => {
    window.testCloudinaryUpload = async (file) => {
      try {
        console.log('🧪 Testing Cloudinary upload...');
        const result = await storageService.uploadFile(file, 'test');
        console.log('✅ Test upload successful:', result);
        return result;
      } catch (error) {
        console.error('❌ Test upload failed:', error);
        throw error;
      }
    };
    
    return () => {
      delete window.testCloudinaryUpload;
    };
  }, []);

  // Dropzone for brand logo and additional images
  const { getRootProps: getLogoRootProps, getInputProps: getLogoInputProps, isDragActive: isLogoDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    maxFiles: 1,
    onDrop: acceptedFiles => {
      try {
        setUploadError('');
        storageService.validateFile(acceptedFiles[0]);
        setBrandLogo(acceptedFiles[0]);
      } catch (error) {
        setUploadError(error.message);
        setBrandLogo(null);
      }
    }
  });

  const { getRootProps: getImagesRootProps, getInputProps: getImagesInputProps, isDragActive: isImagesDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    maxFiles: 5,
    onDrop: acceptedFiles => {
      try {
        setUploadError('');
        acceptedFiles.forEach(file => {
          storageService.validateFile(file);
        });
        setAdditionalImages(prev => [...prev, ...acceptedFiles]);
      } catch (error) {
        setUploadError(error.message);
      }
    }
  });

  const adPackages = [
    {
      id: 'elite',
      name: 'Elite',
      price: 73.91,
      currency: 'USD',
      description: 'Still Graphic',
      features: ['7-day ad run', 'Personal dashboard access', 'Still graphic banner']
    },
    {
      id: 'elite-link',
      name: 'Elite + Link',
      price: 101.58,
      currency: 'USD',
      description: 'Still Graphic with Website Link',
      features: ['7-day ad run', 'Personal dashboard access', 'Still graphic banner', 'Website link included']
    },
    {
      id: 'elite-motion',
      name: 'Elite + Motion',
      price: 110.83,
      currency: 'USD',
      description: 'Motion Banner for Extra Visibility',
      features: ['7-day ad run', 'Personal dashboard access', 'Motion banner', 'Enhanced visibility']
      },
    {
      id: 'elite-motion-link',
      name: 'Elite + Motion + Link',
      price: 138.50,
      currency: 'USD',
      description: 'Motion with Website Link',
      features: ['7-day ad run', 'Personal dashboard access', 'Motion banner', 'Website link included', 'Maximum visibility']
    }
  ];

  const bannerPlans = [
    {
      id: 'plan-a',
      name: 'Plan A - We Create Your Banner',
      description: 'We create your banner based on your website theme',
      features: ['Professional design', 'One minor revision included', 'Additional revisions: $10 each', 'Optional reference images welcome'],
      additionalCost: 10,
      designFee: 10 // $10 design fee
    },
    {
      id: 'plan-b',
      name: 'Plan B - You Provide Banner',
      description: 'You provide your own banner design (still graphic only)',
      features: ['You provide the design', 'Must meet 1440px × 705px dimensions', 'Still graphic format only'],
      additionalCost: 0,
      designFee: 0 // No design fee
    }
  ];

  const removeAdditionalImage = (index) => {
    setAdditionalImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleBannerMethodChange = (method) => {
    setBannerUploadMethod(method);
    setBannerDriveLink('');
    setUploadError('');
    
    // Set default plan based on method
    if (method === 'plan-a') {
      setSelectedPlan('plan-a');
    } else if (method === 'google-drive') {
      setSelectedPlan('plan-b');
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setUploadProgress('Preparing your ad submission...');
    setUploadError('');
    
    try {
      let bannerUrl = '';
      let brandLogoUrl = '';
      let additionalImageUrls = [];
      
      // Handle banner based on selected method
      if (bannerUploadMethod === 'plan-a') {
        // We create the banner - no link needed
        bannerUrl = 'banner-to-be-created';
        setUploadProgress('Banner will be created by our team...');
        
        // If Plan A has an optional Google Drive link, validate it if provided
        if (bannerDriveLink && bannerDriveLink.trim()) {
          setUploadProgress('Validating optional reference images...');
          try {
            const referenceResult = await storageService.handleGoogleDriveLink(bannerDriveLink, 'Reference Images');
            setUploadProgress('Reference images validated...');
          } catch (error) {
            console.log('⚠️ Optional reference images validation failed, continuing with banner creation');
            setUploadProgress('Continuing with banner creation...');
          }
        }
      } else if (bannerUploadMethod === 'google-drive' && bannerDriveLink) {
        // Validate Google Drive link (required for Plan B)
        setUploadProgress('Validating Google Drive link...');
        const bannerResult = await storageService.handleGoogleDriveLink(bannerDriveLink, 'Banner Image');
        bannerUrl = bannerResult.url;
        setUploadProgress('Google Drive link validated...');
      } else if (bannerUploadMethod === 'google-drive' && !bannerDriveLink) {
        throw new Error('Please provide a Google Drive link for your banner image when selecting "You Provide Banner" option');
      }

      // Handle brand logo upload
      if (brandLogo) {
        setUploadProgress('Uploading brand logo...');
        try {
          // Try Cloudinary first for brand logo
          const logoResult = await storageService.uploadFile(brandLogo, 'brand-logos');
          brandLogoUrl = logoResult.url;
          setUploadProgress('Brand logo uploaded to Cloudinary...');
        } catch (uploadError) {
          console.log('⚠️ Cloudinary upload failed for brand logo, using local storage fallback');
          // Fallback to local storage
          const logoResult = await storageService.handleLocalUpload(brandLogo, 'brand-logos');
          brandLogoUrl = logoResult.url;
          setUploadProgress('Brand logo uploaded to local storage...');
        }
      }

      // Handle additional images
      if (additionalImages.length > 0) {
        setUploadProgress('Uploading additional images...');
        for (let i = 0; i < additionalImages.length; i++) {
          try {
            // Try Cloudinary first for additional images
            const imageResult = await storageService.uploadFile(additionalImages[i], 'additional-images');
            additionalImageUrls.push(imageResult.url);
            setUploadProgress(`Additional image ${i + 1} uploaded to Cloudinary...`);
          } catch (uploadError) {
            console.log(`⚠️ Cloudinary upload failed for additional image ${i + 1}, using local storage fallback`);
            // Fallback to local storage
            const imageResult = await storageService.handleLocalUpload(additionalImages[i], 'additional-images');
            additionalImageUrls.push(imageResult.url);
            setUploadProgress(`Additional image ${i + 1} uploaded to local storage...`);
          }
        }
        setUploadProgress('All additional images uploaded...');
      }

      setUploadProgress('Preparing payment...');

      // Prepare ad data for payment step
      const adData = {
        ...data,
        selectedPackage,
        selectedPlan,
        bannerUrl,
        bannerUploadMethod,
        bannerDriveLink: bannerUploadMethod === 'google-drive' ? bannerDriveLink : (bannerUploadMethod === 'plan-a' && bannerDriveLink ? bannerDriveLink : null),
        brandLogoUrl,
        additionalImageUrls,
        status: 'pending',
        createdAt: serverTimestamp(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        price: adPackages.find(pkg => pkg.id === selectedPackage)?.price || 73.91,
        currency: 'USD',
        // Add user identification for dashboard linking
        userId: null, // Will be updated when user is authenticated
        userEmail: data.email, // For dashboard filtering
        businessOwnerName: data.fullName,
        businessOwnerEmail: data.email,
        // Add storage provider info
        storageProvider: storageService.getStorageInfo().provider,
        uploadedAt: new Date().toISOString()
      };

      // Calculate payment amount
      const basePrice = AD_PACKAGE_PRICES[selectedPackage] || 7391; // Default to elite package
      
      // Add $10 design fee if Plan A is selected (We Create Your Banner)
      let totalAmount = basePrice;
      if (selectedPlan === 'plan-a') {
        totalAmount += 1000; // Add $10.00 design fee (1000 cents)
      }
      
      setPaymentAmount(totalAmount);
      setFormData(adData);
      
      // Move to payment step
      setPaymentAmount(totalAmount);
      setFormData(adData);
      
      setCurrentStep('payment');
      setUploadProgress('');
      setUploadError('');
      
    } catch (error) {
      console.error('Error preparing ad submission:', error);
      setUploadProgress('');
      
      // Provide more specific error messages
      if (error.message.includes('Missing or insufficient permissions')) {
        setUploadError('Firebase permissions error. Please check your Firestore security rules.');
      } else if (error.message.includes('Cloudinary')) {
        setUploadError(`Upload error: ${error.message}. Please check your Cloudinary configuration.`);
      } else if (error.message.includes('Google Drive')) {
        setUploadError(`Google Drive error: ${error.message}`);
      } else if (error.message.includes('Firestore')) {
        setUploadError(`Database error: ${error.message}. Please check your Firebase connection.`);
      } else if (error.message.includes('upload')) {
        setUploadError(`File upload error: ${error.message}. Please try a different file.`);
      } else {
        setUploadError(`Error preparing submission: ${error.message}. Please try again.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSuccess = async (paymentResult) => {
    try {
      setUploadProgress('Payment successful! Saving your ad...');
      
      // Update form data with payment information
      const adDataWithPayment = {
        ...formData,
        paymentId: paymentResult.paymentId,
        paymentStatus: 'paid',
        paymentAmount: paymentResult.amount,
        paidAt: new Date().toISOString()
      };

      // Save to database
      await addDoc(collection(db, 'ads'), adDataWithPayment);
      
      setUploadProgress('Ad saved successfully!');
      setPaymentStatus('success');
      
      // Move to success step
      setTimeout(() => {
        setCurrentStep('success');
        setUploadProgress('');
      }, 1500);
      
    } catch (error) {
      console.error('Error saving ad after payment:', error);
      setUploadError('Payment successful but failed to save ad. Please contact support.');
      setPaymentStatus('error');
    }
  };

  const handlePaymentFailure = async (error, adData) => {
    console.error('Payment failed:', error);
    setUploadError(`Payment failed: ${error.message}. Please try again.`);
    setPaymentStatus('error');
    
    // Optionally move back to form step
    // setCurrentStep('form');
  };

  const resetForm = () => {
    setCurrentStep('form');
    setFormData(null);
    setPaymentAmount(0);
    setPaymentStatus(null);
    setUploadProgress('');
    setUploadError('');
    reset();
    setBannerDriveLink('');
    setBrandLogo(null);
    setAdditionalImages([]);
    setBannerUploadMethod('plan-a');
  };

  return (
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-4xl mx-auto">
      {/* Step Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4">
          <div className={`flex items-center space-x-2 ${currentStep === 'form' ? 'text-orange-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === 'form' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              1
            </div>
            <span className="text-sm font-medium">Ad Details</span>
          </div>
          
          <div className="w-12 h-0.5 bg-gray-300"></div>
          
          <div className={`flex items-center space-x-2 ${currentStep === 'payment' ? 'text-orange-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === 'payment' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              2
            </div>
                         <span className="text-sm font-medium">Payment</span>
          </div>
          
          <div className="w-12 h-0.5 bg-gray-300"></div>
          
          <div className={`flex items-center space-x-2 ${currentStep === 'success' ? 'text-orange-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep === 'success' ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              3
            </div>
            <span className="text-sm font-medium">Complete</span>
          </div>
        </div>
      </div>



      {/* Step Content */}
      {currentStep === 'form' && (
        <>
          <div className="text-center mb-8">
            {/* CRB Logo */}
            <div className="mx-auto h-32 w-32 mb-6">
              <img 
                src="/crb.png" 
                alt="CRB Logo" 
                className="h-full w-full object-contain"
              />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to CaribSell1 | Elite Ads Registration
            </h1>
            <p className="text-lg text-orange-600 max-w-2xl mx-auto">
              We're excited to help you showcase your business or brand across our platform. 
              Choose the ad package that best fits your needs and let's get your brand seen!
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact Information */}
            <div className="bg-white rounded-xl shadow-lg border border-orange-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    {...register('fullName', { required: 'Full name is required' })}
                    className="input-field"
                    placeholder="Enter your full name"
                  />
                  {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>}
                </div>

                <div>
                  <label className="form-label">Business/Brand Name *</label>
                  <input
                    type="text"
                    {...register('businessName', { required: 'Business name is required' })}
                    className="input-field"
                    placeholder="Enter your business or brand name"
                  />
                  {errors.businessName && <p className="text-red-500 text-sm mt-1">{errors.businessName.message}</p>}
                </div>

                <div>
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    className="input-field"
                    placeholder="Enter your email address"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                </div>

                <div>
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    {...register('phone', { required: 'Phone number is required' })}
                    className="input-field"
                    placeholder="Enter your phone number"
                  />
                  {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
                </div>

                <div>
                  <label className="form-label">Location/Island *</label>
                  <select
                    {...register('location', { required: 'Please select your location' })}
                    className="input-field"
                  >
                    <option value="">Select your location</option>
                    <option value="Anguilla">Anguilla</option>
                    <option value="Antigua & Barbuda">Antigua & Barbuda</option>
                    <option value="Dominica">Dominica</option>
                    <option value="Grenada">Grenada</option>
                    <option value="Montserrat">Montserrat</option>
                    <option value="Saint Kitts & Nevis">Saint Kitts & Nevis</option>
                    <option value="Saint Vincent & Grenadines">Saint Vincent & Grenadines</option>
                  </select>
                  {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>}
                </div>
              </div>
            </div>

            {/* Ad Package Selection */}
            <div className="bg-white rounded-xl shadow-lg border border-orange-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Choose Your Ad Package</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      selectedPackage === pkg.id
                        ? 'border-caribbean-600 bg-caribbean-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedPackage(pkg.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{pkg.name}</h3>
                      <div className="flex items-center space-x-1 text-caribbean-600">
                        <DollarSign size={16} />
                        <span className="font-bold">{convertPrice(pkg.price)}</span>
                        <span className="text-xs text-gray-500 ml-1">({pkg.price} USD)</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{pkg.description}</p>
                    <ul className="space-y-1">
                      {pkg.features.map((feature, index) => (
                        <li key={index} className="text-xs text-gray-500 flex items-center">
                          <span className="w-1 h-1 bg-caribbean-600 rounded-full mr-2"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Banner Creation Plan */}
            <div className="bg-white rounded-xl shadow-lg border border-orange-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Banner Creation Plan</h2>
              <div className="space-y-4">
                {bannerPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      selectedPlan === plan.id
                        ? 'border-caribbean-600 bg-caribbean-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                      <div className="text-right">
                        {plan.designFee > 0 && (
                          <div className="text-sm text-blue-600 font-medium mb-1">
                            +${plan.designFee} design fee
                          </div>
                        )}
                        {plan.additionalCost > 0 && (
                          <span className="text-sm text-orange-600 font-medium">
                            +${plan.additionalCost} per revision
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{plan.description}</p>
                    <ul className="space-y-1">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="text-xs text-gray-500 flex items-center">
                          <span className="w-1 h-1 bg-caribbean-600 rounded-full mr-2"></span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Ad Details */}
            <div className="bg-white rounded-xl shadow-lg border border-orange-100 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Ad Details</h2>
              <div className="space-y-6">
                <div>
                  <label className="form-label">Ad Title *</label>
                  <input
                    type="text"
                    {...register('adTitle', { required: 'Ad title is required' })}
                    className="input-field"
                    placeholder="Enter your ad title"
                  />
                  {errors.adTitle && <p className="text-red-500 text-sm mt-1">{errors.adTitle.message}</p>}
                </div>

                {/* Banner Section */}
                <div>
                  <label className="form-label">Banner Image</label>
                  
                  {/* Banner Upload Method Selection */}
                  <div className="mb-4">
                    <div className="flex space-x-4">
                      <button
                        type="button"
                        onClick={() => handleBannerMethodChange('plan-a')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          bannerUploadMethod === 'plan-a'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <Image className="inline w-4 h-4 mr-2" />
                        We Create Banner
                        <span className="ml-2 text-xs opacity-80">(+$10 design fee)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBannerMethodChange('google-drive')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          bannerUploadMethod === 'google-drive'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <LinkIcon className="inline w-4 h-4 mr-2" />
                        Google Drive Link
                      </button>
                    </div>
                  </div>

                  {/* Banner Content based on selected method */}
                  {bannerUploadMethod === 'plan-a' ? (
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <Image className="h-5 w-5 text-blue-600" />
                          <span className="text-blue-800 font-medium">We will create your banner</span>
                        </div>
                        <p className="text-sm text-blue-600 mt-1">
                          Our design team will create a professional banner based on your requirements.
                        </p>
                      </div>
                      
                      {/* Optional Google Drive Link for Plan A */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Google Drive Link (Optional) - Reference Images
                        </label>
                        <div className="relative">
                          <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                          <input
                            type="url"
                            value={bannerDriveLink}
                            onChange={(e) => setBannerDriveLink(e.target.value)}
                            className="input-field pl-10"
                            placeholder="https://drive.google.com/file/d/... (optional reference images)"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Optional: Share reference images, brand guidelines, or existing designs to help our team
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Google Drive Link to Your Banner *
                      </label>
                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="url"
                          value={bannerDriveLink}
                          onChange={(e) => setBannerDriveLink(e.target.value)}
                          className="input-field pl-10"
                          placeholder="https://drive.google.com/file/d/... or https://docs.google.com/..."
                          required
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Please ensure your Google Drive file is set to "Anyone with the link can view"
                      </p>
                    </div>
                  )}
                </div>

                {/* Brand Logo Upload */}
                <div>
                  <label className="form-label">Brand Logo (Optional)</label>
                  <div
                    {...getLogoRootProps()}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isLogoDragActive ? 'border-caribbean-600 bg-caribbean-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input {...getLogoInputProps()} />
                    <Image className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    {brandLogo ? (
                      <div>
                        <p className="text-sm text-gray-600">
                          Selected: {brandLogo.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Size: {(brandLogo.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600">
                          {isLogoDragActive ? 'Drop the logo here' : 'Drag & drop your brand logo, or click to select'}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          JPEG, PNG, or GIF up to 5MB
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Images Upload */}
                <div>
                  <label className="form-label">Additional Images (Optional)</label>
                  <div
                    {...getImagesRootProps()}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      isImagesDragActive ? 'border-caribbean-600 bg-caribbean-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input {...getImagesInputProps()} />
                    <Image className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <div>
                      <p className="text-sm text-gray-600">
                        {isImagesDragActive ? 'Drop images here' : 'Drag & drop additional images, or click to select'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Up to 5 images, JPEG, PNG, or GIF up to 5MB each
                      </p>
                    </div>
                  </div>
                  
                  {/* Display selected additional images */}
                  {additionalImages.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium text-gray-700">Selected Images:</p>
                      {additionalImages.map((image, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <span className="text-sm text-gray-600">{image.name}</span>
                          <button
                            type="button"
                            onClick={() => removeAdditionalImage(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Website Link */}
                {(selectedPackage === 'elite-link' || selectedPackage === 'elite-motion-link') && (
                  <div>
                    <label className="form-label">Website/Product Link *</label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="url"
                        {...register('websiteLink', { 
                          required: 'Website link is required for this package',
                          pattern: {
                            value: /^https?:\/\/.+/, 
                            message: 'Please enter a valid URL starting with http:// or https://'
                          }
                        })}
                        className="input-field pl-10"
                        placeholder="https://your-website.com"
                      />
                    </div>
                    {errors.websiteLink && <p className="text-red-500 text-sm mt-1">{errors.websiteLink.message}</p>}
                  </div>
                )}

                {/* Start Date */}
                <div>
                  <label className="form-label">Preferred Start Date *</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="date"
                      {...register('startDate', { required: 'Start date is required' })}
                      className="input-field pl-10"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  {errors.startDate && <p className="text-red-500 text-sm mt-1">{errors.startDate.message}</p>}
                </div>

                {/* Additional Instructions */}
                <div>
                  <label className="form-label">Additional Instructions or Notes</label>
                  <textarea
                    {...register('additionalNotes')}
                    className="input-field"
                    rows={4}
                    placeholder="Any special requirements, color preferences, or additional notes..."
                  />
                </div>
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-gradient-to-r from-orange-50 to-white rounded-xl shadow-lg border border-orange-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Ad Package:</span>
                  <span className="font-medium">
                    {adPackages.find(pkg => pkg.id === selectedPackage)?.name} - ${adPackages.find(pkg => pkg.id === selectedPackage)?.price}
                  </span>
                </div>
                
                {selectedPlan === 'plan-a' && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Design Fee:</span>
                    <span className="font-medium text-orange-600">+$10.00</span>
                  </div>
                )}
                
                <div className="border-t border-gray-300 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">Total:</span>
                    <span className="text-xl font-bold text-orange-600">
                      ${((AD_PACKAGE_PRICES[selectedPackage] || 7391) / 100 + (selectedPlan === 'plan-a' ? 10 : 0)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="text-center pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xl font-semibold px-12 py-4 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 rounded-lg hover:from-orange-600 hover:to-orange-700"
              >
                {isSubmitting ? 'Preparing Payment...' : 'Continue to Payment'}
              </button>
              <p className="text-sm text-gray-500 mt-6 max-w-md mx-auto leading-relaxed">
                By continuing, you agree to our terms and conditions. 
                You'll be able to review your order before payment.
              </p>
            </div>
          </form>
        </>
      )}

      {/* Payment Step */}
      {currentStep === 'payment' && (
        <PaymentForm
          amount={paymentAmount}
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentFailure={handlePaymentFailure}
          adData={formData}
        />
      )}

      {/* Success Step */}
      {currentStep === 'success' && (
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🎉 Ad Registration Complete!
          </h1>
          <p className="text-lg text-orange-600 max-w-2xl mx-auto">
            Thank you for choosing CaribSell1! Your ad has been submitted and will be processed shortly.
          </p>
        </div>
      )}

      {/* Upload Progress */}
      {uploadProgress && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 shadow-sm">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-blue-800">{uploadProgress}</span>
          </div>
        </div>
      )}

      {/* Error Display */}
      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 shadow-sm">
          <div className="flex items-center space-x-2">
            <span className="text-red-800">⚠️ {uploadError}</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {currentStep === 'success' && (
        <div className="text-center mt-8">
          <button
            onClick={resetForm}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-lg px-8 py-3 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Create Another Ad
          </button>
          <p className="text-sm text-gray-500 mt-4">
            You can also view your ads in your dashboard.
          </p>
        </div>
      )}
      </div>
    </div>
  );
};

export default RegistrationForm; 