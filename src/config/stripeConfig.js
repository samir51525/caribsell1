// Stripe Configuration
export const STRIPE_CONFIG = {
  // Test keys - Replace with live keys for production
  publishableKey: 'pk_test_51R4jLhDAhszBDKar28yKRFVAAFOVYo0PIyoJ3OI0zDRUMPqAUNORqftOeVkI5WNyx1Hi1IJkiKzDJrYrEHpPtKiO00N5hvEB0k',
  secretKey: 'sk_test_51R4jLhDAhszBDKartBY9VPCBtSOUeLAce47QPPUAcpWfBsi1YvXsRZfixiMKoGDSLafsUIfHc0oOY9KCkbHgDQUS00jFJoIYxu',
  
  // Currency settings
  currency: 'usd',
  currencySymbol: '$',
  
  // Payment methods
  paymentMethods: ['card'],
  
  // Stripe appearance
  appearance: {
    theme: 'stripe',
    variables: {
      colorPrimary: '#059669', // caribbean-600
      colorBackground: '#ffffff',
      colorText: '#1f2937',
      colorDanger: '#dc2626',
      fontFamily: 'Inter, system-ui, sans-serif',
      spacingUnit: '4px',
      borderRadius: '8px',
    },
  },
};

// Stripe Elements options
export const STRIPE_ELEMENTS_OPTIONS = {
  mode: 'payment',
  amount: 7391, // $73.91 in cents
  currency: 'usd',
  appearance: STRIPE_CONFIG.appearance,
  paymentMethodCreation: 'manual',
};

// Ad package prices in cents (Stripe requires amounts in cents)
export const AD_PACKAGE_PRICES = {
  'elite': 7391, // $73.91
  'elite-link': 10158, // $101.58
  'elite-motion': 11083, // $110.83
  'elite-motion-link': 13850, // $138.50
};

// Additional costs
export const ADDITIONAL_COSTS = {
  bannerRevision: 1000, // $10.00 per revision
  designFee: 1000, // $10.00 design fee for Plan A
};
