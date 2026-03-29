'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { api, Order } from '@/lib/api';
import { formatINR } from '@/lib/currency';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Package,
  ShoppingBag,
  Store,
  XCircle,
} from 'lucide-react';

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PREPARING: 'bg-blue-100 text-blue-800',
  READY: 'bg-green-100 text-green-800',
  COMPLETED: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const statusIcons = {
  PENDING: Clock,
  PREPARING: Package,
  READY: CheckCircle,
  COMPLETED: CheckCircle,
  CANCELLED: XCircle,
};

const orderStatuses: Order['status'][] = [
  'PENDING',
  'PREPARING',
  'READY',
  'COMPLETED',
  'CANCELLED',
];

export default function OwnerOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [draftStatuses, setDraftStatuses] = useState<Record<string, Order['status']>>({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      if (authLoading) return;

      if (user?.role !== 'OWNER') {
        setLoading(false);
        return;
      }

      try {
        setError('');
        const data = await api.getOwnerOrders();
        setOrders(data);
        setDraftStatuses(
          Object.fromEntries(data.map((order) => [order.id, order.status])) as Record<
            string,
            Order['status']
          >
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch owner orders');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [authLoading, user]);

  const handleStatusChange = (orderId: string, status: Order['status']) => {
    setDraftStatuses((current) => ({ ...current, [orderId]: status }));
  };

  const handleUpdateStatus = async (orderId: string) => {
    const nextStatus = draftStatuses[orderId];
    if (!nextStatus) return;

    try {
      setUpdatingId(orderId);
      setError('');
      setSuccess('');
      const updatedOrder = await api.updateOrderStatus(orderId, nextStatus);
      setOrders((current) => current.map((order) => (order.id === orderId ? updatedOrder : order)));
      setDraftStatuses((current) => ({ ...current, [orderId]: updatedOrder.status }));
      setSuccess(`Order #${orderId.slice(-8)} updated to ${updatedOrder.status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Loading owner orders...</p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Owner Orders</h1>
            <p className="mt-2 text-gray-600">
              Review incoming orders and keep students updated with the latest status.
            </p>
          </div>
          <div className="rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-800">
            {orders.length} order{orders.length === 1 ? '' : 's'} found
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 text-sm text-red-800">{error}</div>
        )}

        {success && (
          <div className="mb-6 rounded-md bg-green-50 p-4 text-sm text-green-800">{success}</div>
        )}

        {orders.length === 0 ? (
          <div className="rounded-xl bg-white px-6 py-14 text-center shadow-md">
            <ShoppingBag className="mx-auto mb-4 h-14 w-14 text-gray-400" />
            <h2 className="text-2xl font-bold text-gray-900">No orders yet</h2>
            <p className="mt-2 text-gray-600">
              New customer orders will show up here as soon as students place them.
            </p>
            <Link href="/manage-menu" className="mt-6 inline-block">
              <Button className="bg-orange-500 hover:bg-orange-600">Manage Menu</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const StatusIcon = statusIcons[order.status];
              const ownerItems = order.items.filter((item) => item.menuItem.ownerId === user.id);

              return (
                <div key={order.id} className="rounded-xl bg-white p-6 shadow-md">
                  <div className="mb-6 flex flex-col gap-4 border-b border-gray-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-semibold text-gray-900">
                          Order #{order.id.slice(-8)}
                        </h2>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${statusColors[order.status]}`}
                        >
                          <StatusIcon className="mr-2 h-4 w-4" />
                          {order.status}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
                        <span>
                          Customer: <span className="font-medium text-gray-900">{order.user?.name || 'Unknown'}</span>
                        </span>
                        <span>
                          Email: <span className="font-medium text-gray-900">{order.user?.email || 'Unknown'}</span>
                        </span>
                        <span>
                          Placed: <span className="font-medium text-gray-900">{new Date(order.createdAt).toLocaleString()}</span>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div className="rounded-lg bg-gray-50 px-4 py-3">
                        <p className="text-xs uppercase tracking-wide text-gray-500">Total</p>
                        <p className="mt-1 text-lg font-semibold text-gray-900">
                          {formatINR(order.totalAmount)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-gray-50 px-4 py-3">
                        <p className="text-xs uppercase tracking-wide text-gray-500">Items</p>
                        <p className="mt-1 text-lg font-semibold text-gray-900">{ownerItems.length}</p>
                      </div>
                      <div className="rounded-lg bg-gray-50 px-4 py-3">
                        <p className="text-xs uppercase tracking-wide text-gray-500">Payment</p>
                        <p className="mt-1 text-lg font-semibold text-gray-900">
                          {order.payment?.status || 'PENDING'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_280px]">
                    <div>
                      <h3 className="mb-4 text-lg font-semibold text-gray-900">Ordered Items</h3>
                      <div className="space-y-4">
                        {ownerItems.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex min-w-0 items-center gap-4">
                              {item.menuItem.imageUrl ? (
                                <img
                                  src={item.menuItem.imageUrl}
                                  alt={item.menuItem.name}
                                  className="h-14 w-14 rounded-lg object-cover"
                                />
                              ) : (
                                <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-500">
                                  No image
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="font-semibold text-gray-900">{item.menuItem.name}</p>
                                <div className="mt-1 flex flex-wrap gap-3 text-sm text-gray-500">
                                  <span className="inline-flex items-center">
                                    <Store className="mr-1 h-4 w-4" />
                                    {item.menuItem.category}
                                  </span>
                                  <span>Qty: {item.quantity}</span>
                                </div>
                              </div>
                            </div>

                            <div className="text-right">
                              <p className="text-sm text-gray-500">
                                {formatINR(item.price)} x {item.quantity}
                              </p>
                              <p className="font-semibold text-gray-900">
                                {formatINR(item.price * item.quantity)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <aside className="rounded-xl border border-gray-200 bg-gray-50 p-5">
                      <h3 className="mb-4 text-lg font-semibold text-gray-900">Update Status</h3>

                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Current workflow
                      </label>
                      <select
                        value={draftStatuses[order.id] || order.status}
                        onChange={(event) =>
                          handleStatusChange(order.id, event.target.value as Order['status'])
                        }
                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200"
                      >
                        {orderStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <Button
                        onClick={() => handleUpdateStatus(order.id)}
                        disabled={updatingId === order.id || draftStatuses[order.id] === order.status}
                        className="mt-4 w-full bg-orange-500 hover:bg-orange-600"
                      >
                        {updatingId === order.id ? 'Updating...' : 'Save Status'}
                      </Button>

                      <div className="mt-6 rounded-lg bg-white p-4 text-sm text-gray-600">
                        <p className="font-medium text-gray-900">Customer Contact</p>
                        <p className="mt-2">{order.user?.name || 'Unknown customer'}</p>
                        <p>{order.user?.email || 'No email'}</p>
                        <p>{order.user?.phone || 'No phone provided'}</p>
                      </div>
                    </aside>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
