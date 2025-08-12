import React, { useState } from 'react';
import { useCurrency } from '../contexts/CurrencyContext';
import { Globe, ChevronDown } from 'lucide-react';

const CurrencySelector = () => {
  const { 
    currentCurrency, 
    changeCurrency, 
    getAvailableCurrencies, 
    getCurrentCurrencyInfo,
    userCountry 
  } = useCurrency();
  
  const [isOpen, setIsOpen] = useState(false);
  const [isChanging, setIsChanging] = useState(false);

  const currencies = getAvailableCurrencies();
  const currentCurrencyInfo = getCurrentCurrencyInfo();

  const handleCurrencyChange = async (currencyCode) => {
    if (currencyCode === currentCurrency) {
      setIsOpen(false);
      return;
    }

    try {
      setIsChanging(true);
      await changeCurrency(currencyCode);
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to change currency:', error);
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <div className="relative">
      {/* Currency Display Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isChanging}
        className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-caribbean-500 focus:border-caribbean-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Globe className="h-4 w-4 text-gray-500" />
        <span className="flex items-center space-x-1">
          <span className="text-lg">{currentCurrencyInfo.symbol}</span>
          <span>{currentCurrency}</span>
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Location Info */}
      {userCountry && userCountry !== 'Unknown' && (
        <div className="absolute top-full left-0 mt-1 px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded whitespace-nowrap">
          📍 {userCountry}
        </div>
      )}

      {/* Currency Dropdown */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-300 rounded-md shadow-lg z-50">
          <div className="p-2">
            <div className="text-xs font-medium text-gray-500 mb-2 px-2">
              Select Currency
            </div>
            
            {currencies.map((currency) => (
              <button
                key={currency.code}
                onClick={() => handleCurrencyChange(currency.code)}
                disabled={isChanging}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md transition-colors ${
                  currency.code === currentCurrency
                    ? 'bg-caribbean-100 text-caribbean-700'
                    : 'text-gray-700 hover:bg-gray-100'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{currency.symbol}</span>
                  <div className="text-left">
                    <div className="font-medium">{currency.code}</div>
                    <div className="text-xs text-gray-500">{currency.name}</div>
                  </div>
                </div>
                
                {currency.code === currentCurrency && (
                  <div className="w-2 h-2 bg-caribbean-600 rounded-full"></div>
                )}
              </button>
            ))}
          </div>
          
          {/* Footer */}
          <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 rounded-b-md">
            <div className="text-xs text-gray-500">
              💱 Rates update hourly
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isChanging && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-md">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-caribbean-600"></div>
        </div>
      )}
    </div>
  );
};

export default CurrencySelector;
