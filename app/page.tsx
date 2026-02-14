'use client';

import { useState } from 'react';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { OrdersTable } from '@/components/ordersTable/OrdersTable';
import { OrdersTablePagination } from '@/components/ordersTable/OrdersTablePagination';
import { OrdersTableFilters } from '@/components/ordersTable/OrdersTableFilters';
import { OrdersChart } from '@/components/ordersChart/OrdersChart';
import {
  useOrders,
  useOrdersTableState,
  useStoreNames,
  useSupplierNames,
} from '@/hooks/use-orders';
import { DateRange } from '@/lib/date-presets';
import { createDateWithoutTime } from '@/lib/utils';

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
      <div className="text-sm font-medium text-gray-600 mb-1">{label}</div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
    </div>
  );
}

export default function Home() {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: (() => {
      const date = new Date();
      date.setDate(date.getDate() - 6);
      return createDateWithoutTime(date);
    })(),
    to: createDateWithoutTime(new Date()),
    preset: 'Last 7 Days',
  });

  const { data: orders = [], isLoading, error } = useOrders(dateRange.from, dateRange.to);

  const {
    displayOrders,
    filteredOrders,
    sortKey,
    sortDirection,
    setSort,
    filters,
    setFilters,
    page,
    setPage,
    pageSize,
    totalFiltered,
    totalPages,
  } = useOrdersTableState({
    orders,
    initialSortKey: 'orderDate',
    initialSortDirection: 'desc',
    pageSize: 10,
  });

  const { data: storeNames = [], isLoading: isLoadingStores } = useStoreNames();
  const { data: supplierNames = [], isLoading: isLoadingSuppliers } = useSupplierNames();

  const totalLineItems =
    filteredOrders.reduce((sum, order) => sum + order.lineItems.length, 0);
  const totalAmount = filteredOrders.reduce(
    (sum, order) =>
      sum +
      order.lineItems.reduce((itemSum, item) => itemSum + item.totalPrice, 0),
    0
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Order Data Dashboard
          </h1>

          <DateRangePicker
            value={dateRange}
            onChange={setDateRange}
            placeholder="Select date range"
          />

          {isLoading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
              <p className="mt-4 text-gray-600">Loading orders...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">
                Error loading orders: {(error as Error).message}
              </p>
            </div>
          )}

          {orders.length > 0 && !isLoading && (
            <>
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatBox
                  label="Total Orders"
                  value={filteredOrders.length.toLocaleString()}
                />
                <StatBox
                  label="Total Line Items"
                  value={totalLineItems.toLocaleString()}
                />
                <StatBox
                  label="Total Amount"
                  value={`$${totalAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
                />
              </section>

              <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Orders
                </h2>
                <OrdersTableFilters
                  filters={filters}
                  onFiltersChange={setFilters}
                  storeOptions={storeNames}
                  supplierOptions={supplierNames}
                  isLoadingStores={isLoadingStores}
                  isLoadingSuppliers={isLoadingSuppliers}
                  className="mb-3"
                />
                <OrdersTable
                  orders={displayOrders}
                  sortKey={sortKey}
                  sortDirection={sortDirection}
                  onSort={setSort}
                />
                <OrdersTablePagination
                  page={page}
                  totalPages={totalPages}
                  totalFiltered={totalFiltered}
                  pageSize={pageSize}
                  onPageChange={setPage}
                />
              </section>

              <section>
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  Visualization
                </h2>
                <OrdersChart
                  orders={filteredOrders}
                  dateRange={{ from: dateRange.from, to: dateRange.to }}
                />
              </section>
            </>
          )}

          {orders.length === 0 && !isLoading && !error && (
            <p className="text-gray-600 py-4">
              No orders in the selected date range. Try a different range.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
