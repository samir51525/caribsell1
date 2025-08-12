import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { STRIPE_CONFIG, AD_PACKAGE_PRICES, ADDITIONAL_COSTS } from '../config/stripeConfig';
import { CreditCard, Lock, CheckCircle, AlertCircle, Loader } from 'lucide-react';

// Payment form component that uses Stripe Elements
const PaymentFormContent = ({ amount, onPaymentSuccess, onPaymentFailure, adData }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Confirm the payment
      const { error: submitError } = await elements.submit();
      if (submitError) {
        throw new Error(submitError.message);
      }

      // Simulate payment processing (in production, this would be a real Stripe payment)
      const paymentResult = await simulatePayment(amount, adData);
      
      if (paymentResult.success) {
        setSuccess(true);
        onPaymentSuccess(paymentResult);
      } else {
        throw new Error(paymentResult.error || 'Payment failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setError(error.message);
      onPaymentFailure(error, adData);
    } finally {
      setIsProcessing(false);
    }
  };

  // Simulate payment processing (remove in production)
  const simulatePayment = async (amount, adData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          paymentId: 'pi_' + Date.now(),
          amount: amount,
          status: 'succeeded',
          message: 'Payment successful!'
        });
      }, 2000);
    });
  };

  const formatAmount = (amountInCents) => {
    return (amountInCents / 100).toFixed(2);
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h3>
        <p className="text-gray-600 mb-4">
          Your payment of ${formatAmount(amount)} has been processed successfully.
        </p>
        <p className="text-sm text-gray-500">
          Your ad will be processed and activated shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Payment Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Ad Package:</span>
            <span className="font-medium">{adData?.selectedPackage?.replace('-', ' ')}</span>
          </div>
          <div className="flex justify-between">
            <span>Banner Plan:</span>
            <span className="font-medium">{adData?.selectedPlan === 'plan-a' ? 'We Create' : 'You Provide'}</span>
          </div>
          <div className="flex justify-between">
            <span>Location:</span>
            <span className="font-medium">{adData?.location}</span>
          </div>
          
          {/* Show design fee breakdown */}
          {adData?.selectedPlan === 'plan-a' && (
            <div className="flex justify-between text-blue-600">
              <span>Design Fee:</span>
              <span className="font-medium">+$10.00</span>
            </div>
          )}
          
          {/* Show reference images note if provided */}
          {adData?.selectedPlan === 'plan-a' && adData?.bannerDriveLink && (
            <div className="flex justify-between text-green-600">
              <span>Reference Images:</span>
              <span className="font-medium">✓ Provided</span>
            </div>
          )}
          
          <div className="border-t pt-2 mt-2">
            <div className="flex justify-between text-lg font-semibold">
              <span>Total Amount:</span>
              <span className="text-caribbean-600">${formatAmount(amount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Information
          </label>
          <div className="border border-gray-300 rounded-lg p-4">
            <PaymentElement 
              options={{
                layout: 'tabs',
                fields: {
                  billingDetails: {
                    name: 'auto',
                    email: 'auto',
                    phone: 'auto',
                    address: 'auto'
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Security Notice */}
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Lock className="h-4 w-4" />
          <span>Your payment information is secure and encrypted</span>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!stripe || isProcessing}
          className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <Loader className="h-5 w-5 animate-spin" />
              <span>Processing Payment...</span>
            </>
          ) : (
            <>
              <CreditCard className="h-5 w-5" />
              <span>Pay ${formatAmount(amount)}</span>
            </>
          )}
        </button>

        {/* Terms */}
        <p className="text-xs text-gray-500 text-center">
          By completing this payment, you agree to our terms of service and privacy policy.
        </p>
      </form>
    </div>
  );
};

// Main Payment Form component with Stripe Elements provider
const PaymentForm = ({ amount, onPaymentSuccess, onPaymentFailure, adData }) => {
  const [stripePromise, setStripePromise] = useState(null);

  useEffect(() => {
    // Load Stripe
    const loadStripePromise = async () => {
      try {
        const stripe = await loadStripe(STRIPE_CONFIG.publishableKey);
        setStripePromise(stripe);
      } catch (error) {
        console.error('Failed to load Stripe:', error);
      }
    };

    loadStripePromise();
  }, []);

  if (!stripePromise) {
    return (
      <div className="text-center py-8">
        <Loader className="h-8 w-8 animate-spin text-caribbean-600 mx-auto mb-4" />
        <p className="text-gray-600">Loading payment system...</p>
      </div>
    );
  }

  return (
    <Elements 
      stripe={stripePromise}
      options={{
        mode: 'payment',
        amount: amount,
        currency: STRIPE_CONFIG.currency,
        appearance: STRIPE_CONFIG.appearance,
      }}
    >
      <PaymentFormContent
        amount={amount}
        onPaymentSuccess={onPaymentSuccess}
        onPaymentFailure={onPaymentFailure}
        adData={adData}
      />
    </Elements>
  );
};

export default PaymentForm;
