'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { api, Order } from '@/lib/api';
import { formatINR } from '@/lib/currency';
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  DollarSign,
  Package,
  Receipt,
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

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrder = async () => {
      if (authLoading) return;

      if (!user || !params?.id) {
        setLoading(false);
        return;
      }

      try {
        setError('');
        const orderData = await api.getOrder(params.id);
        setOrder(orderData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [authLoading, params?.id, user]);

  const handlePayment = async () => {
    if (!order) return;

    try {
      setPaying(true);
      setError('');
      await api.createPayment(order.id, 'credit_card');
      const updatedOrder = await api.getOrder(order.id);
      setOrder(updatedOrder);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <Receipt className="mx-auto mb-4 h-14 w-14 text-orange-500" />
          <h1 className="text-2xl font-bold text-gray-900">Login required</h1>
          <p className="mt-2 text-gray-600">Please log in to view your order details.</p>
          <Link href="/login" className="mt-6 inline-block">
            <Button className="bg-orange-500 hover:bg-orange-600">Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-3xl px-4 py-16">
          <Link href="/orders" className="mb-6 inline-flex items-center text-sm text-gray-600 hover:text-orange-500">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Link>

          <div className="rounded-xl bg-white p-8 text-center shadow-md">
            <XCircle className="mx-auto mb-4 h-14 w-14 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">Order not found</h1>
            <p className="mt-2 text-gray-600">
              {error || 'We could not find that order or you do not have access to it.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const StatusIcon = statusIcons[order.status];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/orders" className="mb-6 inline-flex items-center text-sm text-gray-600 hover:text-orange-500">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Orders
        </Link>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 text-sm text-red-800">{error}</div>
        )}

        <div className="rounded-2xl bg-white p-6 shadow-md">
          <div className="flex flex-col gap-4 border-b border-gray-200 pb-6 md:flex-row md:items-start md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Order #{order.id.slice(-8)}</h1>
              <p className="mt-2 text-gray-600">
                Placed on {new Date(order.createdAt).toLocaleDateString()} at{' '}
                {new Date(order.createdAt).toLocaleTimeString()}
              </p>
            </div>

            <span
              className={`inline-flex items-center self-start rounded-full px-3 py-1 text-sm font-medium ${statusColors[order.status]}`}
            >
              <StatusIcon className="mr-2 h-4 w-4" />
              {order.status}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 py-6 md:grid-cols-3">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Total Amount</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{formatINR(order.totalAmount)}</p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Items</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{order.items.length}</p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Payment</p>
              <p className="mt-1 text-lg font-semibold text-gray-900">
                {order.payment ? order.payment.status : 'Not paid yet'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div>
              <h2 className="mb-4 text-xl font-semibold text-gray-900">Ordered Items</h2>

              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {item.menuItem.imageUrl ? (
                        <img
                          src={item.menuItem.imageUrl}
                          alt={item.menuItem.name}
                          className="h-16 w-16 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-500">
                          No image
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="text-lg font-semibold text-gray-900">{item.menuItem.name}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-gray-500">
                          <span className="inline-flex items-center">
                            <Store className="mr-1 h-4 w-4" />
                            {item.menuItem.owner?.name || 'Restaurant'}
                          </span>
                          <span>{item.menuItem.category}</span>
                        </div>
                        {item.menuItem.description && (
                          <p className="mt-2 text-sm text-gray-600">{item.menuItem.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {formatINR(item.price)} x {item.quantity}
                      </p>
                      <p className="text-lg font-semibold text-gray-900">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Order ID</span>
                  <span className="font-medium text-gray-900">{order.id.slice(-8)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Status</span>
                  <span className="font-medium text-gray-900">{order.status}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Created</span>
                  <span className="font-medium text-gray-900">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Payment Method</span>
                  <span className="font-medium text-gray-900">
                    {order.payment?.paymentMethod || 'Pending'}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-medium text-gray-700">Total</span>
                    <span className="text-2xl font-bold text-gray-900">{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
              </div>

              {order.status === 'PENDING' && !order.payment && (
                <Button
                  onClick={handlePayment}
                  disabled={paying}
                  className="mt-6 w-full bg-orange-500 hover:bg-orange-600"
                >
                  {paying ? (
                    'Processing payment...'
                  ) : (
                    <>
                      <DollarSign className="mr-2 h-4 w-4" />
                      Pay Now
                    </>
                  )}
                </Button>
              )}

              {order.payment && (
                <div className="mt-6 rounded-lg bg-white p-4">
                  <div className="mb-2 flex items-center text-gray-900">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Payment Details
                  </div>
                  <p className="text-sm text-gray-600">Status: {order.payment.status}</p>
                  {order.payment.transactionId && (
                    <p className="mt-1 break-all text-sm text-gray-600">
                      Transaction: {order.payment.transactionId}
                    </p>
                  )}
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
