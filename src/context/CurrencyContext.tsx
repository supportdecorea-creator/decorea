import React, { createContext, useContext, useState } from 'react';

export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'EUR';

interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rate: number; // conversion factor from INR
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  INR: { code: 'INR', symbol: '₹', label: 'INR ₹', rate: 1 },
  USD: { code: 'USD', symbol: '$', label: 'USD $', rate: 0.012 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP £', rate: 0.0095 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR €', rate: 0.011 },
};

interface CurrencyContextType {
  currency: CurrencyCode;
  info: CurrencyInfo;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (inrAmount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: 'INR',
  info: CURRENCIES.INR,
  setCurrency: () => undefined,
  formatPrice: (n) => `₹ ${Math.round(n).toLocaleString('en-IN')}`,
});

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem('decorea_currency') as CurrencyCode | null;
      if (saved && CURRENCIES[saved]) return saved;
    } catch {
      /* ignore */
    }
    return 'INR';
  });

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('decorea_currency', c);
    } catch {
      /* ignore */
    }
  };

  const info = CURRENCIES[currency];

  const formatPrice = (inrAmount: number) => {
    const val = Math.round(inrAmount * info.rate);
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';
    return `${info.symbol} ${val.toLocaleString(locale)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, info, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
