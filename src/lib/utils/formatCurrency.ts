import currency from 'currency.js';

/**
 * Parses and formats an amount using Indian numbering system (e.g. ₹12,45,000)
 * Uses currency.js for accurate float arithmetic before formatting.
 */
export const formatCurrency = (amount: number | string, showDecimals: boolean = false): string => {
  const value = currency(amount, { precision: showDecimals ? 2 : 0 }).value;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(value);
};

/**
 * Safely adds amounts avoiding JS float errors
 */
export const addMoney = (a: number | string, b: number | string): number => {
  return currency(a).add(b).value;
};

/**
 * Safely subtracts amounts avoiding JS float errors
 */
export const subtractMoney = (a: number | string, b: number | string): number => {
  return currency(a).subtract(b).value;
};
