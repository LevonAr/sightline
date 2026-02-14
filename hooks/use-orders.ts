'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, type SetStateAction } from 'react';
import type { Order } from '@/types/order';
import { queryKeys } from '@/lib/query-keys';
import { formatDateWithoutTime } from '@/lib/utils';
import {
  getOrderTotal,
  getOrderLineItemCount,
  type OrdersTableSortKey,
  type SortDirection,
  type OrdersTableFilters,
  DEFAULT_ORDERS_TABLE_FILTERS,
  DEFAULT_PAGE_SIZE,
} from '@/lib/utils';

// -----------------------------------------------------------------------------
// useOrders — fetch orders for a date range
// -----------------------------------------------------------------------------

export function useOrders(startDate: Date, endDate: Date) {
  return useQuery({
    queryKey: queryKeys.orders.byDateRange(
      formatDateWithoutTime(startDate),
      formatDateWithoutTime(endDate)
    ),
    queryFn: async () => {
      const { getOrders } = await import('@/actions/orders');
      return getOrders(startDate, endDate);
    },
  });
}

// -----------------------------------------------------------------------------
// useStoreNames — fetch store names for the Store filter dropdown
// -----------------------------------------------------------------------------

export function useStoreNames() {
  return useQuery({
    queryKey: queryKeys.storeNames,
    queryFn: async () => {
      const { getStoreNames } = await import('@/actions/orders');
      return getStoreNames();
    },
  });
}

// -----------------------------------------------------------------------------
// useSupplierNames — fetch supplier names for the Supplier filter dropdown
// -----------------------------------------------------------------------------

export function useSupplierNames() {
  return useQuery({
    queryKey: queryKeys.supplierNames,
    queryFn: async () => {
      const { getSupplierNames } = await import('@/actions/orders');
      return getSupplierNames();
    },
  });
}

// -----------------------------------------------------------------------------
// useOrdersTableState — table state: filters, sort, pagination
// -----------------------------------------------------------------------------

export interface OrdersTableStateOptions {
  orders: Order[] | undefined;
  initialSortKey?: OrdersTableSortKey;
  initialSortDirection?: SortDirection;
  pageSize?: number;
}

/**
 * Central state for orders table: sorting, filtering, and pagination.
 * Use displayOrders for the table; use filteredOrders for charts (full filtered set).
 */
export function useOrdersTableState({
  orders = [],
  initialSortKey = 'orderDate',
  initialSortDirection = 'desc',
  pageSize = DEFAULT_PAGE_SIZE,
}: OrdersTableStateOptions) {
  const [sortKey, setSortKey] = useState<OrdersTableSortKey>(initialSortKey);
  const [sortDirection, setSortDirection] =
    useState<SortDirection>(initialSortDirection);
  const [filters, setFilters] = useState<OrdersTableFilters>(
    DEFAULT_ORDERS_TABLE_FILTERS
  );
  const [page, setPage] = useState(1);
  const [pageSizeState, setPageSizeState] = useState(pageSize);

  const setSort = (key: OrdersTableSortKey) => {
    if (key === sortKey) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const filteredOrders = useMemo(() => {
    if (!orders.length) return [];
    if (
      filters.storeNames.length === 0 &&
      filters.supplierNames.length === 0
    ) {
      return orders;
    }
    return orders.filter((order) => {
      if (
        filters.storeNames.length > 0 &&
        !filters.storeNames.includes(order.storeName)
      ) {
        return false;
      }
      if (filters.supplierNames.length > 0) {
        const orderSuppliers = new Set(
          order.lineItems.map((item) => item.supplierName)
        );
        const hasSelectedSupplier = filters.supplierNames.some((s) =>
          orderSuppliers.has(s)
        );
        if (!hasSelectedSupplier) return false;
      }
      return true;
    });
  }, [orders, filters]);

  const sortedOrders = useMemo(() => {
    const list = [...filteredOrders];
    const mult = sortDirection === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;
      switch (sortKey) {
        case 'orderNumber':
          aVal = a.orderNumber;
          bVal = b.orderNumber;
          break;
        case 'storeName':
          aVal = a.storeName;
          bVal = b.storeName;
          break;
        case 'orderDate':
          aVal = a.orderDate.getTime();
          bVal = b.orderDate.getTime();
          break;
        case 'totalAmount':
          aVal = getOrderTotal(a);
          bVal = getOrderTotal(b);
          break;
        case 'lineItemCount':
          aVal = getOrderLineItemCount(a);
          bVal = getOrderLineItemCount(b);
          break;
        default:
          return 0;
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return mult * (aVal - bVal);
      }
      return mult * String(aVal).localeCompare(String(bVal));
    });
    return list;
  }, [filteredOrders, sortKey, sortDirection]);

  const totalFiltered = sortedOrders.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSizeState));
  const safePage = Math.min(page, totalPages);
  const displayOrders = useMemo(() => {
    const start = (safePage - 1) * pageSizeState;
    return sortedOrders.slice(start, start + pageSizeState);
  }, [sortedOrders, safePage, pageSizeState]);

  const setFiltersAndResetPage = (next: SetStateAction<OrdersTableFilters>) => {
    setFilters(next);
    setPage(1);
  };

  return {
    displayOrders,
    filteredOrders: sortedOrders,
    sortKey,
    sortDirection,
    setSort,
    filters,
    setFilters: setFiltersAndResetPage,
    page: safePage,
    setPage,
    pageSize: pageSizeState,
    setPageSize: setPageSizeState,
    totalFiltered,
    totalPages,
  };
}
