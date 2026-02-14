'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useMemo, useState, useCallback, useEffect } from 'react';
import type { Order } from '@/types/order';
import { getOrderTotal } from '@/lib/utils';
import { formatDateWithoutTime } from '@/lib/utils';
import { eachDayInRange } from '@/lib/utils';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export interface OrdersChartProps {
  orders: Order[];
  dateRange: { from: Date; to: Date };
  className?: string;
}

const LINE_COLORS = [
  'rgb(30, 64, 175)',
  'rgb(234, 88, 12)',
  'rgb(22, 163, 74)',
  'rgb(168, 85, 247)',
  'rgb(236, 72, 153)',
  'rgb(14, 165, 233)',
  'rgb(202, 138, 4)',
  'rgb(127, 29, 29)',
];

function getDailyTotalsByStore(
  orders: Order[],
  from: Date,
  to: Date
): {
  labels: string[];
  storeNames: string[];
  dataByStore: Map<string, number[]>;
} {
  const dayKey = (d: Date) => formatDateWithoutTime(d);
  const days = eachDayInRange(from, to);
  const labels = days.map((d) => format(d, 'MMM d'));

  const storeNames = Array.from(
    new Set(orders.map((o) => o.storeName).filter(Boolean))
  ).sort();
  const allStoresKey = 'All stores';
  const singleStoreOnly = storeNames.length === 1;
  const seriesKeys = singleStoreOnly
    ? storeNames
    : [allStoresKey, ...storeNames];

  const totalsByDayAndStore = new Map<string, Map<string, number>>();
  for (const order of orders) {
    const dKey = dayKey(order.orderDate);
    if (!totalsByDayAndStore.has(dKey)) {
      totalsByDayAndStore.set(dKey, new Map());
    }
    const dayMap = totalsByDayAndStore.get(dKey)!;
    const total = getOrderTotal(order);
    if (!singleStoreOnly) {
      dayMap.set(allStoresKey, (dayMap.get(allStoresKey) ?? 0) + total);
    }
    dayMap.set(order.storeName, (dayMap.get(order.storeName) ?? 0) + total);
  }

  const dataByStore = new Map<string, number[]>();
  for (const store of seriesKeys) {
    dataByStore.set(
      store,
      days.map((d) => totalsByDayAndStore.get(dayKey(d))?.get(store) ?? 0)
    );
  }
  return { labels, storeNames: seriesKeys, dataByStore };
}

function buildChartOptions(): import('chart.js').ChartOptions<'line'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Daily order totals by store',
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: $${Number(context.raw).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`,
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: 'Date' },
        ticks: { maxRotation: 45, minRotation: 0 },
      },
      y: {
        title: { display: true, text: 'Total amount ($)' },
        beginAtZero: true,
        ticks: {
          callback: (value) =>
            typeof value === 'number'
              ? `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
              : value,
        },
      },
    },
  };
}

function defaultVisibility(storeNames: string[]): Record<string, boolean> {
  return Object.fromEntries(storeNames.map((name) => [name, true]));
}

export function OrdersChart({
  orders,
  dateRange,
  className,
}: OrdersChartProps) {
  const { labels, storeNames, dataByStore } = useMemo(
    () => getDailyTotalsByStore(orders, dateRange.from, dateRange.to),
    [orders, dateRange.from, dateRange.to]
  );

  const [visibility, setVisibility] = useState<Record<string, boolean>>(() =>
    defaultVisibility(storeNames)
  );

  useEffect(() => {
    setVisibility(defaultVisibility(storeNames));
  }, [storeNames.join(',')]);

  const visibleStoreNames = useMemo(
    () => storeNames.filter((name) => visibility[name] !== false),
    [storeNames, visibility]
  );
  const allVisible = visibleStoreNames.length === storeNames.length;

  const toggle = useCallback(
    (storeName: string) => {
      setVisibility((prev) => ({
        ...prev,
        [storeName]: !prev[storeName],
      }));
    },
    []
  );

  const showOnly = useCallback((storeName: string) => {
    setVisibility((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) next[key] = false;
      next[storeName] = true;
      return next;
    });
  }, []);

  const showAll = useCallback(() => {
    setVisibility((prev) =>
      Object.fromEntries(Object.keys(prev).map((k) => [k, true]))
    );
  }, []);

  const chartData = useMemo(() => {
    const datasets = visibleStoreNames.map((storeName, i) => {
      const origIndex = storeNames.indexOf(storeName);
      const color = LINE_COLORS[origIndex % LINE_COLORS.length];
      const fillColor = color.replace('rgb(', 'rgba(').replace(')', ', 0.08)');
      return {
        label: storeName,
        data: dataByStore.get(storeName) ?? [],
        borderColor: color,
        backgroundColor: fillColor,
        fill: false,
        tension: 0.2,
      };
    });
    return { labels, datasets };
  }, [labels, visibleStoreNames, storeNames, dataByStore]);

  return (
    <div className={cn('rounded-lg border border-gray-200 bg-white p-4', className)}>
      <p className="text-sm font-medium text-gray-600 mb-2">
        Chart (Chart.js) — Daily order totals by store. Data: {orders.length} order(s).
      </p>
      <div className="flex gap-4 h-[640px]">
        <div className="flex flex-col gap-0.5 shrink-0 pt-8">
          {!allVisible && (
            <button
              type="button"
              onClick={showAll}
              className="text-xs text-blue-600 hover:underline mb-1 text-left"
            >
              Show all
            </button>
          )}
          {storeNames.map((storeName, i) => {
            const isVisible = visibility[storeName] !== false;
            const color = LINE_COLORS[i % LINE_COLORS.length];
            return (
              <div
                key={storeName}
                className="flex items-center gap-2 py-0.5"
              >
                <button
                  type="button"
                  onClick={() => toggle(storeName)}
                  className="flex items-center gap-2 text-left min-w-0"
                  title={isVisible ? 'Hide line' : 'Show line'}
                >
                  <span
                    className="shrink-0 w-3 h-3 rounded-sm border border-gray-300"
                    style={{ backgroundColor: isVisible ? color : 'transparent' }}
                  />
                  <span
                    className={cn(
                      'text-sm truncate',
                      !isVisible && 'text-gray-400 line-through'
                    )}
                  >
                    {storeName}
                  </span>
                </button>
                {storeNames.length > 1 && (
                  <button
                    type="button"
                    onClick={() => showOnly(storeName)}
                    className="text-xs text-gray-500 hover:text-gray-800 shrink-0"
                    title="Show only this line"
                  >
                    Only
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex-1 min-w-0">
          <Line data={chartData} options={buildChartOptions()} />
        </div>
      </div>
    </div>
  );
}
