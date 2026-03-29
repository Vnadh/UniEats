'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Utensils, Users, ShoppingCart, Star } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
            Welcome to <span className="text-orange-500">UniEats</span>
          </h1>
          <p className="mt-3 text-xl text-gray-500 sm:text-2xl md:text-3xl">
            University Food Ordering System
          </p>
          <p className="mt-4 text-lg text-gray-600">
            Order delicious food from campus restaurants and track your orders in real-time
          </p>
        </div>

        <div className="mt-10">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                <Utensils className="h-8 w-8 text-orange-500" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Browse Menu</h3>
              <p className="mt-2 text-sm text-gray-500">
                Explore delicious food options from various campus restaurants
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <ShoppingCart className="h-8 w-8 text-blue-500" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Easy Ordering</h3>
              <p className="mt-2 text-sm text-gray-500">
                Simple and intuitive ordering process with real-time cart updates
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <Users className="h-8 w-8 text-green-500" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Track Orders</h3>
              <p className="mt-2 text-sm text-gray-500">
                Monitor your order status from preparation to delivery
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
                <Star className="h-8 w-8 text-purple-500" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">Rate & Review</h3>
              <p className="mt-2 text-sm text-gray-500">
                Share your experience and help others make better choices
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <div className="space-y-4">
            {user ? (
              <>
                <h2 className="text-2xl font-bold text-gray-900">
                  Welcome back, {user.name}!
                </h2>
                <div className="space-x-4">
                  {user.role === 'STUDENT' && (
                    <>
                      <Link href="/menu">
                        <Button size="lg" className="bg-orange-500 hover:bg-orange-600">
                          Browse Menu
                        </Button>
                      </Link>
                      <Link href="/orders">
                        <Button variant="outline" size="lg">
                          My Orders
                        </Button>
                      </Link>
                    </>
                  )}
                  {user.role === 'OWNER' && (
                    <>
                      <Link href="/dashboard">
                        <Button size="lg" className="bg-orange-500 hover:bg-orange-600">
                          Dashboard
                        </Button>
                      </Link>
                      <Link href="/manage-menu">
                        <Button variant="outline" size="lg">
                          Manage Menu
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900">
                  Get Started Today
                </h2>
                <div className="space-x-4">
                  <Link href="/register">
                    <Button size="lg" className="bg-orange-500 hover:bg-orange-600">
                      Register Now
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="outline" size="lg">
                      Sign In
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
