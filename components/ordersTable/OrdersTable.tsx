'use client';

import { format } from 'date-fns';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { Order } from '@/types/order';
import {
  getOrderTotal,
  getOrderLineItemCount,
  type OrdersTableSortKey,
  type SortDirection,
} from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface OrdersTableProps {
  orders: Order[];
  sortKey: OrdersTableSortKey;
  sortDirection: SortDirection;
  onSort: (key: OrdersTableSortKey) => void;
  className?: string;
}

const COLUMNS: { key: OrdersTableSortKey; label: string }[] = [
  { key: 'orderDate', label: 'Order Date' },
  { key: 'orderNumber', label: 'Order Number' },
  { key: 'lineItemCount', label: 'Line Items' },
  { key: 'storeName', label: 'Store Name' },
  { key: 'totalAmount', label: 'Total Amount' },
];

function SortIcon({
  columnKey,
  currentKey,
  direction,
}: {
  columnKey: OrdersTableSortKey;
  currentKey: OrdersTableSortKey;
  direction: SortDirection;
}) {
  if (columnKey !== currentKey) {
    return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
  }
  
  return direction === 'asc' ? (
    <ArrowDown className="h-4 w-4 text-gray-700" />
  ) : (
    <ArrowUp className="h-4 w-4 text-gray-700" />
  );
}

function renderCell(order: Order, key: OrdersTableSortKey) {
  switch (key) {
    case 'orderDate':
      return (
        <td
          key={key}
          className="px-4 py-3 text-gray-700 whitespace-nowrap"
        >
          {format(new Date(order.orderDate), 'MMM d, yyyy')}
        </td>
      );
    case 'orderNumber':
      return (
        <td
          key={key}
          className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap"
        >
          {order.orderNumber}
        </td>
      );
    case 'lineItemCount':
      return (
        <td
          key={key}
          className="px-4 py-3 text-gray-700 tabular-nums"
        >
          {getOrderLineItemCount(order)}
        </td>
      );
    case 'storeName':
      return (
        <td key={key} className="px-4 py-3 text-gray-700">
          {order.storeName}
        </td>
      );
    case 'totalAmount':
      return (
        <td
          key={key}
          className="px-4 py-3 text-gray-700 tabular-nums"
        >
          ${getOrderTotal(order).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </td>
      );
  }
}

export function OrdersTable({
  orders,
  sortKey,
  sortDirection,
  onSort,
  className,
}: OrdersTableProps) {
  return (
    <div className={cn('overflow-x-auto rounded-lg border border-gray-200', className)}>
      <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
        <thead className="bg-gray-50">
          <tr>
            {COLUMNS.map(({ key, label }) => (
              <th
                key={key}
                scope="col"
                className="px-4 py-3 font-semibold text-gray-900"
              >
                <button
                  type="button"
                  onClick={() => onSort(key)}
                  className="inline-flex items-center gap-1.5 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded"
                >
                  {label}
                  <SortIcon
                    columnKey={key}
                    currentKey={sortKey}
                    direction={sortDirection}
                  />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {orders.length === 0 ? (
            <tr>
              <td
                colSpan={COLUMNS.length}
                className="px-4 py-8 text-center text-gray-500"
              >
                No orders to display.
              </td>
            </tr>
          ) : (
            orders.map((order) => (
              <tr
                key={order.orderNumber}
                className="hover:bg-gray-50 transition-colors"
              >
                {COLUMNS.map(({ key }) => renderCell(order, key))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
