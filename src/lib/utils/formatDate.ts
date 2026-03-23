import { format, formatDistanceToNow } from 'date-fns';

/**
 * Formats date as 'dd MMM yyyy' (e.g., 05 Oct 2024)
 */
export const formatDisplayDate = (date: string | Date | number): string => {
  return format(new Date(date), 'dd MMM yyyy');
};

/**
 * Returns a relative time string (e.g., '2 days ago', 'in 3 hours')
 */
export const formatRelativeTime = (date: string | Date | number): string => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

/**
 * Returns the Indian Financial Year string for a given date (e.g., '2023-24')
 * Financial year runs from April 1 to March 31.
 */
export const getFinancialYear = (date: string | Date | number = new Date()): string => {
  const d = new Date(date);
  const currentYear = d.getFullYear();
  const currentMonth = d.getMonth(); // 0-indexed (0 = Jan, 3 = Apr, 11 = Dec)

  if (currentMonth >= 3) {
    // April or later: FY is currentYear to nextYear
    return `${currentYear}-${(currentYear + 1).toString().slice(2)}`;
  } else {
    // Jan-Mar: FY is prevYear to currentYear
    return `${currentYear - 1}-${currentYear.toString().slice(2)}`;
  }
};
