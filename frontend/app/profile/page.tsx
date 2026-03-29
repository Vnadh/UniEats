'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { User, Mail, Phone, Calendar, LogOut, Utensils } from 'lucide-react';

export default function Profile() {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    setLoading(true);
    logout();
    window.location.href = '/';
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-gray-600">Please log in to view your profile.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="mt-2 text-gray-600">Manage your account information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Information</h2>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                      <User className="h-6 w-6 text-orange-500" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-500">Full Name</label>
                    <p className="text-lg font-medium text-gray-900">{user.name}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <Mail className="h-6 w-6 text-blue-500" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-500">Email Address</label>
                    <p className="text-lg font-medium text-gray-900">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                      <Utensils className="h-6 w-6 text-green-500" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-500">Account Type</label>
                    <p className="text-lg font-medium text-gray-900">
                      {user.role === 'STUDENT' ? 'Student' : 'Restaurant Owner'}
                    </p>
                  </div>
                </div>

                {user.phone && (
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                        <Phone className="h-6 w-6 text-purple-500" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-500">Phone Number</label>
                      <p className="text-lg font-medium text-gray-900">{user.phone}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-gray-500" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-500">Member Since</label>
                    <p className="text-lg font-medium text-gray-900">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Actions</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-medium text-blue-900 mb-2">Quick Links</h3>
                  <div className="space-y-2">
                    {user.role === 'STUDENT' ? (
                      <>
                        <a href="/orders" className="block text-blue-700 hover:text-blue-800">
                          View Order History →
                        </a>
                        <a href="/cart" className="block text-blue-700 hover:text-blue-800">
                          Shopping Cart →
                        </a>
                      </>
                    ) : (
                      <>
                        <a href="/dashboard" className="block text-blue-700 hover:text-blue-800">
                          Dashboard →
                        </a>
                        <a href="/manage-menu" className="block text-blue-700 hover:text-blue-800">
                          Manage Menu →
                        </a>
                      </>
                    )}
                    <a href="/menu" className="block text-blue-700 hover:text-blue-800">
                      Browse Menu →
                    </a>
                  </div>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h3 className="font-medium text-yellow-900 mb-2">Account Settings</h3>
                  <p className="text-sm text-yellow-700 mb-3">
                    Need to update your information or change your password?
                  </p>
                  <Button variant="outline" size="sm" className="w-full">
                    Edit Profile
                  </Button>
                </div>

                <div className="p-4 bg-red-50 rounded-lg">
                  <h3 className="font-medium text-red-900 mb-2">Sign Out</h3>
                  <p className="text-sm text-red-700 mb-3">
                    Sign out of your account securely
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    disabled={loading}
                    className="w-full text-red-600 border-red-300 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    {loading ? 'Signing out...' : 'Sign Out'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
