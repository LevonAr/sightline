export const queryKeys = {
  orders: {
    byDateRange: (startDate: string, endDate: string) =>
      ['orders', startDate, endDate] as const,
  },
  storeNames: ['storeNames'] as const,
  supplierNames: ['supplierNames'] as const,
} as const;

