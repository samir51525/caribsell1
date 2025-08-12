// Currency Service for CaribSell1 Elite Ads
// Handles automatic currency detection and conversion

class CurrencyService {
  constructor() {
    this.apiKey = 'dc59d8702f7103cc2ef80353';
    this.baseCurrency = 'USD';
    this.exchangeRates = {};
    this.userCurrency = 'USD';
    this.userCountry = null;
    this.lastUpdate = null;
    this.updateInterval = 1000 * 60 * 60; // 1 hour
  }

  // Detect user's country and currency
  async detectUserLocation() {
    try {
      // Try IP geolocation first
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      
      this.userCountry = data.country_name;
      this.userCurrency = data.currency || 'USD';
      
      console.log('🌍 Location detected:', {
        country: this.userCountry,
        currency: this.userCurrency
      });
      
      return { country: this.userCountry, currency: this.userCurrency };
    } catch (error) {
      console.warn('⚠️ IP geolocation failed, using browser locale:', error);
      
      // Fallback to browser locale
      const locale = navigator.language || 'en-US';
      const currency = this.getCurrencyFromLocale(locale);
      
      this.userCurrency = currency;
      // Don't set country to 'Unknown' - just leave it as null
      // this.userCountry = 'Unknown';
      
      return { country: this.userCountry, currency: this.userCurrency };
    }
  }

  // Get currency from browser locale
  getCurrencyFromLocale(locale) {
    const currencyMap = {
      // North America
      'en-US': 'USD',
      'en-CA': 'CAD',
      
      // Europe
      'en-GB': 'GBP',
      'de-DE': 'EUR',
      'fr-FR': 'EUR',
      'es-ES': 'EUR',
      'it-IT': 'EUR',
      'ru-RU': 'RUB',
      
      // Asia Pacific
      'en-AU': 'AUD',
      'ja-JP': 'JPY',
      'ko-KR': 'KRW',
      'zh-CN': 'CNY',
      'hi-IN': 'INR',
      'bn-BD': 'BDT', // Bangladeshi Taka
      'ar-SA': 'SAR',
      'pt-BR': 'BRL',
      
      // Caribbean - Eastern Caribbean Dollar (XCD)
      'en-AI': 'XCD', // Anguilla
      'en-AG': 'XCD', // Antigua & Barbuda
      'en-DM': 'XCD', // Dominica
      'en-GD': 'XCD', // Grenada
      'en-MS': 'XCD', // Montserrat
      'en-KN': 'XCD', // Saint Kitts & Nevis
      'en-LC': 'XCD', // Saint Lucia
      'en-VC': 'XCD', // Saint Vincent & Grenadines
      
      // Caribbean - Other currencies
      'nl-AW': 'AWG', // Aruba
      'nl-CW': 'ANG', // Curaçao
      'nl-SX': 'ANG', // Sint Maarten
      'en-BS': 'BSD', // Bahamas
      'en-BB': 'BBD', // Barbados
      'en-BZ': 'BZD', // Belize
      'en-BM': 'BMD', // Bermuda
      'en-KY': 'KYD', // Cayman Islands
      'en-VG': 'USD', // British Virgin Islands
      'es-PR': 'USD', // Puerto Rico
      'en-TC': 'USD', // Turks & Caicos
      'en-VI': 'USD', // U.S. Virgin Islands
      'es-CU': 'CUP', // Cuba
      'es-DO': 'DOP', // Dominican Republic
      'en-GY': 'GYD', // Guyana
      'ht-HT': 'HTG', // Haiti
      'en-JM': 'JMD', // Jamaica
      'nl-SR': 'SRD', // Suriname
      'en-TT': 'TTD'  // Trinidad & Tobago
    };
    
    return currencyMap[locale] || currencyMap[locale.split('-')[0]] || 'USD';
  }

  // Fetch exchange rates from API
  async fetchExchangeRates() {
    try {
      const now = Date.now();
      
      // Check if we need to update rates
      if (this.lastUpdate && (now - this.lastUpdate) < this.updateInterval) {
        console.log('✅ Using cached exchange rates');
        return this.exchangeRates;
      }

      console.log('🔄 Fetching fresh exchange rates...');
      
      const response = await fetch(`https://v6.exchangerate-api.com/v6/${this.apiKey}/latest/${this.baseCurrency}`);
      const data = await response.json();
      
      if (data.result === 'success') {
        this.exchangeRates = data.conversion_rates;
        this.lastUpdate = now;
        
        console.log('✅ Exchange rates updated:', Object.keys(this.exchangeRates).length, 'currencies');
        return this.exchangeRates;
      } else {
        throw new Error('Exchange rate API error');
      }
    } catch (error) {
      console.error('❌ Failed to fetch exchange rates:', error);
      
      // Return cached rates if available
      if (Object.keys(this.exchangeRates).length > 0) {
        console.log('⚠️ Using cached exchange rates due to API error');
        return this.exchangeRates;
      }
      
      // Return default rates for common currencies
      return {
        USD: 1,
        EUR: 0.85,
        GBP: 0.73,
        JPY: 110.0,
        CAD: 1.25,
        AUD: 1.35,
        CNY: 6.45,
        INR: 74.0,
        BDT: 85.0, // Bangladeshi Taka
        SAR: 3.75
      };
    }
  }

  // Convert price from USD to target currency
  convertPrice(usdPrice, targetCurrency = null) {
    const currency = targetCurrency || this.userCurrency;
    
    if (currency === this.baseCurrency) {
      return usdPrice;
    }
    
    const rate = this.exchangeRates[currency];
    if (!rate) {
      console.warn(`⚠️ Exchange rate not found for ${currency}, using USD`);
      return usdPrice;
    }
    
    const convertedPrice = usdPrice * rate;
    return this.formatPrice(convertedPrice, currency);
  }

  // Format price with currency symbol
  formatPrice(price, currency) {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    
    return formatter.format(price);
  }

  // Get currency symbol
  getCurrencySymbol(currency) {
    const symbols = {
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
      CAD: 'C$',
      AUD: 'A$',
      CNY: '¥',
      INR: '₹',
      BDT: '৳', // Bangladeshi Taka
      SAR: 'ر.س'
    };
    
    return symbols[currency] || currency;
  }

  // Get all available currencies
  getAvailableCurrencies() {
    return [
      // Major World Currencies
      { code: 'USD', name: 'US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Euro', symbol: '€' },
      { code: 'GBP', name: 'British Pound', symbol: '£' },
      { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
      { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
      { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
      { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
      { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
      { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳' },
      { code: 'SAR', name: 'Saudi Riyal', symbol: 'ر.س' },
      
      // Caribbean Currencies
      { code: 'XCD', name: 'Eastern Caribbean Dollar', symbol: 'EC$' },
      { code: 'AWG', name: 'Aruban Florin', symbol: 'ƒ' },
      { code: 'ANG', name: 'Netherlands Antillean Guilder', symbol: 'ƒ' },
      { code: 'BSD', name: 'Bahamian Dollar', symbol: 'B$' },
      { code: 'BBD', name: 'Barbadian Dollar', symbol: 'BBD$' },
      { code: 'BZD', name: 'Belize Dollar', symbol: 'BZ$' },
      { code: 'BMD', name: 'Bermudian Dollar', symbol: 'BD$' },
      { code: 'KYD', name: 'Cayman Islands Dollar', symbol: 'CI$' },
      { code: 'CUP', name: 'Cuban Peso', symbol: '₱' },
      { code: 'DOP', name: 'Dominican Peso', symbol: 'RD$' },
      { code: 'GYD', name: 'Guyanese Dollar', symbol: 'G$' },
      { code: 'HTG', name: 'Haitian Gourde', symbol: 'G' },
      { code: 'JMD', name: 'Jamaican Dollar', symbol: 'J$' },
      { code: 'SRD', name: 'Surinamese Dollar', symbol: 'SRD$' },
      { code: 'TTD', name: 'Trinidad & Tobago Dollar', symbol: 'TT$' }
    ];
  }

  // Set user's preferred currency
  setUserCurrency(currency) {
    this.userCurrency = currency;
    localStorage.setItem('caribsell1_preferred_currency', currency);
    console.log('💰 User currency set to:', currency);
  }

  // Get user's preferred currency from storage
  getUserCurrency() {
    const stored = localStorage.getItem('caribsell1_preferred_currency');
    if (stored) {
      this.userCurrency = stored;
    }
    return this.userCurrency;
  }

  // Initialize the service
  async initialize() {
    try {
      // Get stored currency preference
      this.getUserCurrency();
      
      // Detect user location
      await this.detectUserLocation();
      
      // Fetch exchange rates
      await this.fetchExchangeRates();
      
      console.log('✅ Currency service initialized successfully');
      return true;
    } catch (error) {
      console.error('❌ Currency service initialization failed:', error);
      return false;
    }
  }
}

// Create and export singleton instance
const currencyService = new CurrencyService();
export default currencyService;
