// Mock API Service for demo purposes
// In production, this would be replaced with real API calls to your backend

class ApiService {
  constructor() {
    this.baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
  }

  // Create a payment intent
  async createPaymentIntent(amount, currency = 'usd', metadata = {}) {
    try {
      console.log('💰 Creating payment intent via API:', { amount, currency, metadata });
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful response
      return {
        success: true,
        clientSecret: 'pi_mock_' + Date.now() + '_secret_' + Math.random().toString(36).substr(2, 9),
        paymentIntentId: 'pi_mock_' + Date.now(),
        amount: amount,
        currency: currency,
        status: 'requires_payment_method',
        metadata: metadata
      };
    } catch (error) {
      console.error('❌ API Error creating payment intent:', error);
      throw new Error('Failed to create payment intent');
    }
  }

  // Confirm payment
  async confirmPayment(paymentIntentId, paymentMethodId) {
    try {
      console.log('💳 Confirming payment via API:', { paymentIntentId, paymentMethodId });
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock successful payment confirmation
      return {
        success: true,
        paymentIntentId: paymentIntentId,
        status: 'succeeded',
        amount: 7391, // Mock amount
        currency: 'usd',
        paymentMethodId: paymentMethodId,
        confirmedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ API Error confirming payment:', error);
      throw new Error('Failed to confirm payment');
    }
  }

  // Get payment status
  async getPaymentStatus(paymentIntentId) {
    try {
      console.log('🔍 Getting payment status via API:', paymentIntentId);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock payment status
      return {
        success: true,
        paymentIntentId: paymentIntentId,
        status: 'succeeded',
        amount: 7391,
        currency: 'usd',
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ API Error getting payment status:', error);
      throw new Error('Failed to get payment status');
    }
  }

  // Submit ad data
  async submitAd(adData) {
    try {
      console.log('📝 Submitting ad via API:', adData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock successful ad submission
      return {
        success: true,
        adId: 'ad_' + Date.now(),
        status: 'submitted',
        message: 'Ad submitted successfully',
        submittedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ API Error submitting ad:', error);
      throw new Error('Failed to submit ad');
    }
  }

  // Update ad status
  async updateAdStatus(adId, status, updates = {}) {
    try {
      console.log('🔄 Updating ad status via API:', { adId, status, updates });
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock successful status update
      return {
        success: true,
        adId: adId,
        status: status,
        updatedAt: new Date().toISOString(),
        message: 'Ad status updated successfully'
      };
    } catch (error) {
      console.error('❌ API Error updating ad status:', error);
      throw new Error('Failed to update ad status');
    }
  }

  // Get user ads
  async getUserAds(userEmail) {
    try {
      console.log('👤 Getting user ads via API:', userEmail);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock user ads data
      return {
        success: true,
        ads: [
          {
            id: 'ad_1',
            adTitle: 'Sample Ad 1',
            businessName: 'Sample Business',
            status: 'active',
            location: 'Anguilla',
            selectedPackage: 'elite',
            createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
            expiresAt: new Date(Date.now() + 6 * 86400000).toISOString() // 6 days from now
          },
          {
            id: 'ad_2',
            adTitle: 'Sample Ad 2',
            businessName: 'Sample Business',
            status: 'pending',
            location: 'Grenada',
            selectedPackage: 'elite-motion',
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 7 * 86400000).toISOString() // 7 days from now
          }
        ],
        total: 2
      };
    } catch (error) {
      console.error('❌ API Error getting user ads:', error);
      throw new Error('Failed to get user ads');
    }
  }

  // Health check
  async healthCheck() {
    try {
      console.log('🏥 Performing API health check...');
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      return {
        success: true,
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      };
    } catch (error) {
      console.error('❌ API Health check failed:', error);
      throw new Error('API health check failed');
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;
