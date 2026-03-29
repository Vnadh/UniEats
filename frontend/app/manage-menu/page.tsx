'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { api, MenuItem } from '@/lib/api';
import { formatINR } from '@/lib/currency';
import { AlertCircle, Pencil, Plus, Save, Store, Trash2, X } from 'lucide-react';

interface MenuFormState {
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
}

const emptyForm: MenuFormState = {
  name: '',
  description: '',
  price: '',
  category: '',
  imageUrl: '',
};

const inputClassName =
  'w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200';

const normalizeMenuItem = (item: MenuItem): MenuItem => ({
  ...item,
  reviews: item.reviews ?? [],
});

export default function ManageMenuPage() {
  const { user, loading: authLoading } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [form, setForm] = useState<MenuFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<MenuFormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadMenuItems = async () => {
      if (authLoading) return;

      if (user?.role !== 'OWNER') {
        setLoading(false);
        return;
      }

      try {
        setError('');
        const items = await api.getMenuItems();
        setMenuItems(items.filter((item) => item.ownerId === user.id).map(normalizeMenuItem));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch menu items');
      } finally {
        setLoading(false);
      }
    };

    loadMenuItems();
  }, [authLoading, user]);

  const resetMessages = () => {
    setError('');
    setSuccess('');
  };

  const normalizePayload = (source: MenuFormState) => ({
    name: source.name.trim(),
    description: source.description.trim() || undefined,
    price: Number(source.price),
    category: source.category.trim(),
    imageUrl: source.imageUrl.trim() || undefined,
  });

  const validateForm = (source: MenuFormState) => {
    if (!source.name.trim()) return 'Name is required.';
    if (!source.category.trim()) return 'Category is required.';
    if (!source.price.trim() || Number.isNaN(Number(source.price)) || Number(source.price) <= 0) {
      return 'Price must be a number greater than 0.';
    }
    return '';
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resetMessages();

    const validationError = validateForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      const createdItem = await api.createMenuItem(normalizePayload(form));
      setMenuItems((current) => [normalizeMenuItem(createdItem), ...current]);
      setForm(emptyForm);
      setSuccess('Menu item created successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create menu item');
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (item: MenuItem) => {
    resetMessages();
    setEditingId(item.id);
    setEditingForm({
      name: item.name,
      description: item.description || '',
      price: String(item.price),
      category: item.category,
      imageUrl: item.imageUrl || '',
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingForm(emptyForm);
  };

  const handleUpdate = async (id: string) => {
    resetMessages();

    const validationError = validateForm(editingForm);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      const updatedItem = await api.updateMenuItem(id, normalizePayload(editingForm));
      setMenuItems((current) =>
        current.map((item) => (item.id === id ? normalizeMenuItem(updatedItem) : item))
      );
      cancelEditing();
      setSuccess('Menu item updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update menu item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    resetMessages();

    try {
      setSaving(true);
      await api.deleteMenuItem(id);
      setMenuItems((current) => current.filter((item) => item.id !== id));
      if (editingId === id) {
        cancelEditing();
      }
      setSuccess('Menu item deleted successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete menu item');
    } finally {
      setSaving(false);
    }
  };

  const renderFormFields = (
    source: MenuFormState,
    onChange: (field: keyof MenuFormState, value: string) => void
  ) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
        <input
          type="text"
          value={source.name}
          onChange={(event) => onChange('name', event.target.value)}
          className={inputClassName}
          placeholder="Paneer Wrap"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
        <input
          type="number"
          min="0"
          step="0.01"
          value={source.price}
          onChange={(event) => onChange('price', event.target.value)}
          className={inputClassName}
          placeholder="99"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <input
          type="text"
          value={source.category}
          onChange={(event) => onChange('category', event.target.value)}
          className={inputClassName}
          placeholder="Snacks"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
        <input
          type="url"
          value={source.imageUrl}
          onChange={(event) => onChange('imageUrl', event.target.value)}
          className={inputClassName}
          placeholder="https://example.com/image.jpg"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={source.description}
          onChange={(event) => onChange('description', event.target.value)}
          rows={3}
          className={inputClassName}
          placeholder="Short description of the dish"
        />
      </div>
    </div>
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Loading menu manager...</p>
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
          <AlertCircle className="mx-auto mb-4 h-14 w-14 text-orange-500" />
          <h1 className="text-2xl font-bold text-gray-900">Login required</h1>
          <p className="mt-2 text-gray-600">Please log in as an owner to manage your menu.</p>
          <Link href="/login" className="mt-6 inline-block">
            <Button className="bg-orange-500 hover:bg-orange-600">Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== 'OWNER') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <Store className="mx-auto mb-4 h-14 w-14 text-red-500" />
          <h1 className="text-2xl font-bold text-gray-900">Owner access only</h1>
          <p className="mt-2 text-gray-600">This page is available only for restaurant owners.</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Manage Menu</h1>
            <p className="mt-2 text-gray-600">
              Create, update, and remove the dishes shown to students.
            </p>
          </div>
          <div className="rounded-lg bg-orange-50 px-4 py-3 text-sm text-orange-800">
            {menuItems.length} item{menuItems.length === 1 ? '' : 's'} in your menu
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-md bg-red-50 p-4 text-sm text-red-800">{error}</div>
        )}

        {success && (
          <div className="mb-6 rounded-md bg-green-50 p-4 text-sm text-green-800">{success}</div>
        )}

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[380px_minmax(0,1fr)]">
          <section className="rounded-xl bg-white p-6 shadow-md">
            <div className="mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-orange-500" />
              <h2 className="text-xl font-semibold text-gray-900">Add Menu Item</h2>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              {renderFormFields(form, (field, value) =>
                setForm((current) => ({ ...current, [field]: value }))
              )}

              <Button
                type="submit"
                disabled={saving}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                {saving ? 'Saving...' : 'Create Item'}
              </Button>
            </form>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-md">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Your Current Items</h2>
            </div>

            {menuItems.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-300 px-6 py-12 text-center">
                <Store className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                <p className="text-lg font-medium text-gray-900">No menu items yet</p>
                <p className="mt-2 text-sm text-gray-600">
                  Add your first item using the form on the left.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {menuItems.map((item) => {
                  const isEditing = editingId === item.id;
                  const reviewCount = item.reviews?.length ?? 0;

                  return (
                    <div key={item.id} className="rounded-xl border border-gray-200 p-5">
                      {isEditing ? (
                        <div className="space-y-4">
                          {renderFormFields(editingForm, (field, value) =>
                            setEditingForm((current) => ({ ...current, [field]: value }))
                          )}

                          <div className="flex flex-wrap gap-3">
                            <Button
                              onClick={() => handleUpdate(item.id)}
                              disabled={saving}
                              className="bg-orange-500 hover:bg-orange-600"
                            >
                              <Save className="mr-2 h-4 w-4" />
                              Save Changes
                            </Button>
                            <Button variant="outline" onClick={cancelEditing} disabled={saving}>
                              <X className="mr-2 h-4 w-4" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 flex flex-wrap items-center gap-3">
                              <h3 className="text-xl font-semibold text-gray-900">{item.name}</h3>
                              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-medium text-orange-700">
                                {item.category}
                              </span>
                            </div>

                            <p className="mb-3 text-sm text-gray-600">
                              {item.description || 'No description added yet.'}
                            </p>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                              <span className="font-semibold text-gray-900">{formatINR(item.price)}</span>
                              <span>{reviewCount} review{reviewCount === 1 ? '' : 's'}</span>
                              {item.imageUrl && (
                                <a
                                  href={item.imageUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-orange-600 hover:text-orange-700"
                                >
                                  View image
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button variant="outline" onClick={() => startEditing(item)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => handleDelete(item.id)}
                              disabled={saving}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
