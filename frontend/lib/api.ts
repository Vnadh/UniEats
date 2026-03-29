const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'OWNER';
  phone?: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  imageUrl?: string;
  available: boolean;
  ownerId: string;
  owner: {
    id: string;
    name: string;
  };
  reviews: Review[];
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  payment?: Payment;
  user?: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
  menuItem: MenuItem;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  paymentMethod?: string;
  transactionId?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  menuItemId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: {
    name: string;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
}

// API Client
class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const url = `${API_URL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.getToken()) {
      headers.Authorization = `Bearer ${this.getToken()}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Request failed');
    }

    return response;
  }

  // Auth
  async register(data: {
    email: string;
    password: string;
    name: string;
    role: 'STUDENT' | 'OWNER';
    phone?: string;
  }): Promise<AuthResponse> {
    const response = await this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const result = await response.json();
    this.setToken(result.token);
    return result;
  }

  async getMe(): Promise<User> {
    const response = await this.request('/api/auth/me');
    return response.json();
  }

  // Menu
  async getMenuItems(): Promise<MenuItem[]> {
    const response = await this.request('/api/menu');
    return response.json();
  }

  async createMenuItem(data: {
    name: string;
    description?: string;
    price: number;
    category: string;
    imageUrl?: string;
  }): Promise<MenuItem> {
    const response = await this.request('/api/menu', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async updateMenuItem(id: string, data: Partial<MenuItem>): Promise<MenuItem> {
    const response = await this.request(`/api/menu/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async deleteMenuItem(id: string): Promise<void> {
    await this.request(`/api/menu/${id}`, {
      method: 'DELETE',
    });
  }

  // Orders
  async createOrder(items: { menuItemId: string; quantity: number }[]): Promise<Order> {
    const response = await this.request('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ items }),
    });
    return response.json();
  }

  async getOrders(): Promise<Order[]> {
    const response = await this.request('/api/orders');
    return response.json();
  }

  async getOrder(id: string): Promise<Order> {
    const response = await this.request(`/api/orders/${id}`);
    return response.json();
  }

  async getOwnerOrders(): Promise<Order[]> {
    const response = await this.request('/api/owner/orders');
    return response.json();
  }

  async updateOrderStatus(id: string, status: Order['status']): Promise<Order> {
    const response = await this.request(`/api/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    return response.json();
  }

  // Payments
  async createPayment(orderId: string, paymentMethod: string): Promise<Payment> {
    const response = await this.request('/api/payments', {
      method: 'POST',
      body: JSON.stringify({ orderId, paymentMethod }),
    });
    return response.json();
  }

  // Reviews
  async createReview(data: {
    menuItemId: string;
    rating: number;
    comment?: string;
  }): Promise<Review> {
    const response = await this.request('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async getReviews(menuItemId: string): Promise<Review[]> {
    const response = await this.request(`/api/reviews/${menuItemId}`);
    return response.json();
  }
}

export const api = new ApiClient();
