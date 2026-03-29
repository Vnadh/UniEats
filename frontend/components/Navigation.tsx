'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { ShoppingCart, User, LogOut, Utensils } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Navigation() {
  const { user, logout } = useAuth();
  const { getTotalItems } = useCart();

  return (
    <nav className="bg-white shadow-lg border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Utensils className="h-8 w-8 text-orange-500" />
              <span className="text-xl font-bold text-gray-900">UniEats</span>
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link href="/menu" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md text-sm font-medium">
                  Menu
                </Link>
                {user.role === 'STUDENT' && (
                  <>
                    <Link href="/cart" className="relative">
                      <Button variant="outline" size="sm">
                        <ShoppingCart className="h-4 w-4" />
                        {getTotalItems() > 0 && (
                          <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                            {getTotalItems()}
                          </span>
                        )}
                      </Button>
                    </Link>
                    <Link href="/orders" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md text-sm font-medium">
                      My Orders
                    </Link>
                  </>
                )}
                {user.role === 'OWNER' && (
                  <>
                    <Link href="/dashboard" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md text-sm font-medium">
                      Dashboard
                    </Link>
                    <Link href="/manage-menu" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md text-sm font-medium">
                      Manage Menu
                    </Link>
                  </>
                )}
                <Link href="/profile" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md text-sm font-medium">
                  <User className="h-4 w-4" />
                </Link>
                <Button variant="outline" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-700 hover:text-orange-500 px-3 py-2 rounded-md text-sm font-medium">
                  Login
                </Link>
                <Link href="/register" className="bg-orange-500 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-orange-600">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
