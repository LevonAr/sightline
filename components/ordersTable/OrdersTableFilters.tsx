'use client';

import { MultiSelectPopover } from '@/components/ui/multi-select-popover';
import type { OrdersTableFilters } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface OrdersTableFiltersProps {
  filters: OrdersTableFilters;
  onFiltersChange: (filters: OrdersTableFilters) => void;
  storeOptions: string[];
  supplierOptions: string[];
  isLoadingStores?: boolean;
  isLoadingSuppliers?: boolean;
  className?: string;
}

export function OrdersTableFilters({
  filters,
  onFiltersChange,
  storeOptions,
  supplierOptions,
  isLoadingStores,
  isLoadingSuppliers,
  className,
}: OrdersTableFiltersProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <MultiSelectPopover
        label="Store"
        options={storeOptions}
        selected={filters.storeNames}
        onChange={(storeNames) =>
          onFiltersChange({ ...filters, storeNames })
        }
        placeholder="All stores"
        disabled={isLoadingStores}
      />
      <MultiSelectPopover
        label="Supplier"
        options={supplierOptions}
        selected={filters.supplierNames}
        onChange={(supplierNames) =>
          onFiltersChange({ ...filters, supplierNames })
        }
        placeholder="All suppliers"
        disabled={isLoadingSuppliers}
      />
    </div>
  );
}
