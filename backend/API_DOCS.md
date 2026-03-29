# UniEats Backend API Documentation

## Base URL
`http://localhost:5000`

## Authentication
All protected routes require JWT token in Authorization header:
`Authorization: Bearer <token>`

## Authentication Routes

### POST /api/auth/register
Register a new user (STUDENT or OWNER)

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "STUDENT", // or "OWNER"
  "phone": "+1234567890" // optional
}
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "STUDENT",
    "phone": "+1234567890",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_here"
}
```

### POST /api/auth/login
Login user

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "STUDENT",
    "phone": "+1234567890",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt_token_here"
}
```

### GET /api/auth/me
Get current user profile (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "user_id",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "STUDENT",
  "phone": "+1234567890",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

## Menu Routes

### GET /api/menu
Get all available menu items

**Response:**
```json
[
  {
    "id": "menu_item_id",
    "name": "Burger",
    "description": "Delicious burger",
    "price": 9.99,
    "category": "Fast Food",
    "imageUrl": "http://example.com/image.jpg",
    "available": true,
    "ownerId": "owner_id",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "owner": {
      "id": "owner_id",
      "name": "Restaurant Owner"
    },
    "reviews": []
  }
]
```

### POST /api/menu
Create new menu item (Protected, OWNER only)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Pizza",
  "description": "Delicious pizza",
  "price": 12.99,
  "category": "Italian",
  "imageUrl": "http://example.com/pizza.jpg" // optional
}
```

### PUT /api/menu/:id
Update menu item (Protected, OWNER only)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Updated Pizza",
  "description": "Updated description",
  "price": 14.99,
  "category": "Italian",
  "imageUrl": "http://example.com/new-pizza.jpg" // optional
}
```

### DELETE /api/menu/:id
Delete menu item (Protected, OWNER only)

**Headers:**
```
Authorization: Bearer <token>
```

## Order Routes

### POST /api/orders
Create new order (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "items": [
    {
      "menuItemId": "menu_item_id",
      "quantity": 2
    }
  ]
}
```

**Response:**
```json
{
  "id": "order_id",
  "userId": "user_id",
  "totalAmount": 25.98,
  "status": "PENDING",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "items": [
    {
      "id": "order_item_id",
      "orderId": "order_id",
      "menuItemId": "menu_item_id",
      "quantity": 2,
      "price": 12.99,
      "menuItem": {
        "id": "menu_item_id",
        "name": "Pizza",
        "price": 12.99
      }
    }
  ]
}
```

### GET /api/orders
Get user's orders (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "order_id",
    "userId": "user_id",
    "totalAmount": 25.98,
    "status": "PENDING",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "items": [],
    "payment": null
  }
]
```

### GET /api/orders/:id
Get specific order (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

### GET /api/owner/orders
Get restaurant owner's orders (Protected, OWNER only)

**Headers:**
```
Authorization: Bearer <token>
```

### PUT /api/orders/:id/status
Update order status (Protected, OWNER only)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "PREPARING" // PENDING, PREPARING, READY, COMPLETED, CANCELLED
}
```

## Payment Routes

### POST /api/payments
Process payment (Mock implementation) (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "orderId": "order_id",
  "paymentMethod": "credit_card"
}
```

**Response:**
```json
{
  "id": "payment_id",
  "orderId": "order_id",
  "amount": 25.98,
  "status": "COMPLETED",
  "paymentMethod": "credit_card",
  "transactionId": "TXN_1234567890_abc123",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "order": {
    "id": "order_id",
    "items": []
  }
}
```

## Review Routes

### POST /api/reviews
Create/update review (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "menuItemId": "menu_item_id",
  "rating": 5, // 1-5 stars
  "comment": "Great food!" // optional
}
```

### GET /api/reviews/:menuItemId
Get reviews for menu item

**Response:**
```json
[
  {
    "id": "review_id",
    "userId": "user_id",
    "menuItemId": "menu_item_id",
    "rating": 5,
    "comment": "Great food!",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "user": {
      "name": "John Doe"
    }
  }
]
```

## Error Responses

All error responses follow this format:
```json
{
  "error": "Error message"
}
```

Common HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error
