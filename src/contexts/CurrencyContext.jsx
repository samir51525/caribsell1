import React, { createContext, useContext, useState, useEffect } from 'react';
import currencyService from '../services/currencyService';

const CurrencyContext = createContext();

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

export const CurrencyProvider = ({ children }) => {
  const [currentCurrency, setCurrentCurrency] = useState('USD');
  const [exchangeRates, setExchangeRates] = useState({});
  const [userCountry, setUserCountry] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize currency service
  useEffect(() => {
    const initializeCurrency = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const success = await currencyService.initialize();
        if (success) {
          setCurrentCurrency(currencyService.getUserCurrency());
          setExchangeRates(currencyService.exchangeRates);
          setUserCountry(currencyService.userCountry);
        } else {
          setError('Failed to initialize currency service');
        }
      } catch (err) {
        setError(err.message);
        console.error('Currency initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initializeCurrency();
  }, []);

  // Change currency
  const changeCurrency = async (newCurrency) => {
    try {
      setCurrentCurrency(newCurrency);
      currencyService.setUserCurrency(newCurrency);
      
      // Refresh exchange rates if needed
      if (Object.keys(exchangeRates).length === 0) {
        const rates = await currencyService.fetchExchangeRates();
        setExchangeRates(rates);
      }
    } catch (error) {
      console.error('Error changing currency:', error);
      setError('Failed to change currency');
    }
  };

  // Convert price
  const convertPrice = (usdPrice) => {
    if (currentCurrency === 'USD') {
      return currencyService.formatPrice(usdPrice, 'USD');
    }
    
    const rate = exchangeRates[currentCurrency];
    if (!rate) {
      return currencyService.formatPrice(usdPrice, 'USD');
    }
    
    const convertedPrice = usdPrice * rate;
    return currencyService.formatPrice(convertedPrice, currentCurrency);
  };

  // Get available currencies
  const getAvailableCurrencies = () => {
    return currencyService.getAvailableCurrencies();
  };

  // Get current currency info
  const getCurrentCurrencyInfo = () => {
    const currencies = getAvailableCurrencies();
    return currencies.find(c => c.code === currentCurrency) || currencies[0];
  };

  const value = {
    currentCurrency,
    exchangeRates,
    userCountry,
    isLoading,
    error,
    changeCurrency,
    convertPrice,
    getAvailableCurrencies,
    getCurrentCurrencyInfo
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};
