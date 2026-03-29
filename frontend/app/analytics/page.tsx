'use client';

import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useAuth } from '@/contexts/AuthContext';
import { api, MenuItem, Order } from '@/lib/api';
import { formatINR } from '@/lib/currency';
import {
  AlertCircle,
  BarChart3,
  Clock3,
  DollarSign,
  Package,
  ShoppingBag,
  Star,
  TrendingUp,
  Utensils,
} from 'lucide-react';

interface AnalyticsStats {
  totalOrders: number;
  completedOrders: number;
  activeOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  totalMenuItems: number;
}

interface TopItemStat {
  id: string;
  name: string;
  category: string;
  quantitySold: number;
  revenue: number;
}

interface DailyTrend {
  label: string;
  orders: number;
  revenue: number;
}

const statusColors: Record<Order['status'], string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PREPARING: 'bg-blue-100 text-blue-800',
  READY: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default function AnalyticsPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAnalytics = async () => {
      if (authLoading) return;

      if (user?.role !== 'OWNER') {
        setLoading(false);
        return;
      }

      try {
        setError('');
        const [ownerOrders, allMenuItems] = await Promise.all([
          api.getOwnerOrders(),
          api.getMenuItems(),
        ]);

        setOrders(ownerOrders);
        setMenuItems(allMenuItems.filter((item) => item.ownerId === user.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [authLoading, user]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'OWNER') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <AlertCircle className="mx-auto mb-4 h-14 w-14 text-red-500" />
          <h1 className="text-2xl font-bold text-gray-900">Owner access only</h1>
          <p className="mt-2 text-gray-600">
            This page is available only for restaurant owners.
          </p>
        </div>
      </div>
    );
  }

  const completedOrders = orders.filter((order) => order.status === 'COMPLETED');
  const activeOrders = orders.filter(
    (order) => order.status === 'PENDING' || order.status === 'PREPARING' || order.status === 'READY'
  );
  const totalRevenue = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const averageOrderValue = orders.length > 0 ? orders.reduce((sum, order) => sum + order.totalAmount, 0) / orders.length : 0;

  const stats: AnalyticsStats = {
    totalOrders: orders.length,
    completedOrders: completedOrders.length,
    activeOrders: activeOrders.length,
    totalRevenue,
    averageOrderValue,
    totalMenuItems: menuItems.length,
  };

  const statusCounts = {
    PENDING: orders.filter((order) => order.status === 'PENDING').length,
    PREPARING: orders.filter((order) => order.status === 'PREPARING').length,
    READY: orders.filter((order) => order.status === 'READY').length,
    COMPLETED: orders.filter((order) => order.status === 'COMPLETED').length,
    CANCELLED: orders.filter((order) => order.status === 'CANCELLED').length,
  };

  const topItemsMap = new Map<string, TopItemStat>();
  for (const order of orders) {
    for (const item of order.items) {
      if (item.menuItem.ownerId !== user.id) continue;

      const existing = topItemsMap.get(item.menuItemId);
      const nextQuantity = (existing?.quantitySold || 0) + item.quantity;
      const nextRevenue = (existing?.revenue || 0) + item.quantity * item.price;

      topItemsMap.set(item.menuItemId, {
        id: item.menuItemId,
        name: item.menuItem.name,
        category: item.menuItem.category,
        quantitySold: nextQuantity,
        revenue: nextRevenue,
      });
    }
  }

  const topItems = Array.from(topItemsMap.values())
    .sort((a, b) => b.quantitySold - a.quantitySold || b.revenue - a.revenue)
    .slice(0, 5);

  const recentTrendsMap = new Map<string, DailyTrend>();
  for (const order of orders) {
    const label = new Date(order.createdAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    const existing = recentTrendsMap.get(label) || { label, orders: 0, revenue: 0 };
    existing.orders += 1;
    if (order.status === 'COMPLETED') {
      existing.revenue += order.totalAmount;
    }
    recentTrendsMap.set(label, existing);
  }

  const recentTrends = Array.from(recentTrendsMap.values()).slice(-7);
  const maxTrendOrders = Math.max(...recentTrends.map((trend) => trend.orders), 1);

  const averageRating =
    menuItems.length > 0
      ? menuItems.reduce((sum, item) => {
          if (!item.reviews?.length) return sum;
          const itemAverage =
            item.reviews.reduce((reviewSum, review) => reviewSum + review.rating, 0) / item.reviews.length;
          return sum + itemAverage;
        }, 0) / Math.max(menuItems.filter((item) => item.reviews?.length).length, 1)
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="mt-2 text-gray-600">
              Track performance across orders, revenue, menu activity, and customer feedback.
            </p>
          </div>
          <div className="rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-800">
            Based on {orders.length} owner order{orders.length === 1 ? '' : 's'}
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 text-sm text-red-800">{error}</div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl bg-white p-6 shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-green-100 p-3">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Completed Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{formatINR(stats.totalRevenue)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-3">
                <ShoppingBag className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-orange-100 p-3">
                <Clock3 className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Active Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeOrders}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-md">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-purple-100 p-3">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Avg. Order Value</p>
                <p className="text-2xl font-bold text-gray-900">{formatINR(stats.averageOrderValue)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-8">
            <section className="rounded-xl bg-white p-6 shadow-md">
              <div className="mb-5 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-orange-500" />
                <h2 className="text-xl font-semibold text-gray-900">Recent Trend</h2>
              </div>

              {recentTrends.length === 0 ? (
                <p className="text-sm text-gray-600">No order data available yet.</p>
              ) : (
                <div className="space-y-4">
                  {recentTrends.map((trend) => (
                    <div key={trend.label}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-700">{trend.label}</span>
                        <span className="text-gray-500">
                          {trend.orders} order{trend.orders === 1 ? '' : 's'} • {formatINR(trend.revenue)}
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-orange-500"
                          style={{ width: `${(trend.orders / maxTrendOrders) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl bg-white p-6 shadow-md">
              <div className="mb-5 flex items-center gap-2">
                <Utensils className="h-5 w-5 text-orange-500" />
                <h2 className="text-xl font-semibold text-gray-900">Top Selling Items</h2>
              </div>

              {topItems.length === 0 ? (
                <p className="text-sm text-gray-600">Sales will appear here once orders are placed.</p>
              ) : (
                <div className="space-y-4">
                  {topItems.map((item, index) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          {index + 1}. {item.name}
                        </p>
                        <p className="text-sm text-gray-500">{item.category}</p>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <span>{item.quantitySold} sold</span>
                        <span className="font-medium text-gray-900">{formatINR(item.revenue)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section className="rounded-xl bg-white p-6 shadow-md">
              <div className="mb-5 flex items-center gap-2">
                <Package className="h-5 w-5 text-orange-500" />
                <h2 className="text-xl font-semibold text-gray-900">Order Status Mix</h2>
              </div>

              <div className="space-y-3">
                {(Object.keys(statusCounts) as Order['status'][]).map((status) => (
                  <div key={status} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[status]}`}>
                      {status}
                    </span>
                    <span className="font-semibold text-gray-900">{statusCounts[status]}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-md">
              <div className="mb-5 flex items-center gap-2">
                <Star className="h-5 w-5 text-orange-500" />
                <h2 className="text-xl font-semibold text-gray-900">Menu Insights</h2>
              </div>

              <div className="space-y-4">
                <div className="rounded-lg bg-gray-50 px-4 py-3">
                  <p className="text-sm text-gray-500">Menu Items</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stats.totalMenuItems}</p>
                </div>
                <div className="rounded-lg bg-gray-50 px-4 py-3">
                  <p className="text-sm text-gray-500">Completed Orders</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{stats.completedOrders}</p>
                </div>
                <div className="rounded-lg bg-gray-50 px-4 py-3">
                  <p className="text-sm text-gray-500">Average Rating</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">
                    {Number.isFinite(averageRating) && averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
