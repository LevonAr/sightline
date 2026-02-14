import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { addDays, format } from 'date-fns';
import type { Order } from '@/types/order';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a date into YYYY-MM-DD format
 */
export const formatDateWithoutTime = (date: Date) => {
  return date.toISOString().split('T')[0];
};

/**
 * Creates a Date object without time components (set to midnight in local time)
 */
export const createDateWithoutTime = (date: Date): Date => {
  const newDate = new Date(date);
  newDate.setHours(0, 0, 0, 0);
  return newDate;
};

/**
 * Formats a date range with preset label
 */
export const formatDateRangeWithPreset = (
  startDate: Date,
  endDate: Date,
  presetLabel?: string | null
): string => {
  const formattedStartDate = format(startDate, 'MMM d, yyyy');
  const formattedEndDate = format(endDate, 'MMM d, yyyy');

  const isSingleDate =
    startDate.getFullYear() === endDate.getFullYear() &&
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getDate() === endDate.getDate();

  let result: string;

  if (isSingleDate) {
    result = formattedStartDate;
  } else {
    result = `${formattedStartDate} - ${formattedEndDate}`;
  }

  if (presetLabel) {
    result += ` (${presetLabel})`;
  }

  return result;
};

/**
 * Returns all dates from start (inclusive) to end (inclusive), one day at a time.
 */
export function eachDayInRange(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  let d = new Date(start);
  d.setHours(0, 0, 0, 0);
  const endNorm = new Date(end);
  endNorm.setHours(0, 0, 0, 0);
  while (d.getTime() <= endNorm.getTime()) {
    days.push(new Date(d));
    d = addDays(d, 1);
  }
  return days;
}

// -----------------------------------------------------------------------------
// Order helpers & table types
// -----------------------------------------------------------------------------

/** Total amount for an order (sum of line item totalPrice). */
export function getOrderTotal(order: Order): number {
  return order.lineItems.reduce((sum, item) => sum + item.totalPrice, 0);
}

/** Number of line items for an order. */
export function getOrderLineItemCount(order: Order): number {
  return order.lineItems.length;
}

export type OrdersTableSortKey =
  | 'orderNumber'
  | 'storeName'
  | 'orderDate'
  | 'totalAmount'
  | 'lineItemCount';

export type SortDirection = 'asc' | 'desc';

export interface OrdersTableFilters {
  storeNames: string[];
  supplierNames: string[];
}

export const DEFAULT_ORDERS_TABLE_FILTERS: OrdersTableFilters = {
  storeNames: [],
  supplierNames: [],
};

export const DEFAULT_PAGE_SIZE = 10;

