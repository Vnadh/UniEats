# UniEats Test Credentials

## Test Users

### Student Account
- **Email:** `student@unieats.com`
- **Password:** `student123`
- **Name:** Student User
- **Role:** STUDENT
- **Phone:** +1234567890

### Restaurant Owner Account
- **Email:** `owner@unieats.com`
- **Password:** `owner123`
- **Name:** Restaurant Owner
- **Role:** OWNER
- **Phone:** +0987654321

## API Testing Examples

### 1. Register Student User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@unieats.com",
    "password": "student123",
    "name": "Student User",
    "role": "STUDENT",
    "phone": "+1234567890"
  }'
```

### 2. Register Restaurant Owner
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@unieats.com",
    "password": "owner123",
    "name": "Restaurant Owner",
    "role": "OWNER",
    "phone": "+0987654321"
  }'
```

### 3. Login (Student)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@unieats.com",
    "password": "student123"
  }'
```

### 4. Login (Owner)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@unieats.com",
    "password": "owner123"
  }'
```

### 5. Get User Profile (requires token)
```bash
# Replace <token> with actual JWT from login response
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer <token>"
```

### 6. Create Menu Item (requires owner token)
```bash
curl -X POST http://localhost:5000/api/menu \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <owner_token>" \
  -d '{
    "name": "Classic Burger",
    "description": "Juicy beef burger with lettuce, tomato, and cheese",
    "price": 9.99,
    "category": "Fast Food",
    "imageUrl": "https://example.com/burger.jpg"
  }'
```

### 7. Get Menu Items
```bash
curl -X GET http://localhost:5000/api/menu
```

### 8. Create Order (requires student token)
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <student_token>" \
  -d '{
    "items": [
      {
        "menuItemId": "<menu_item_id>",
        "quantity": 2
      }
    ]
  }'
```

### 9. Get User Orders
```bash
curl -X GET http://localhost:5000/api/orders \
  -H "Authorization: Bearer <student_token>"
```

### 10. Process Payment (Mock)
```bash
curl -X POST http://localhost:5000/api/payments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <student_token>" \
  -d '{
    "orderId": "<order_id>",
    "paymentMethod": "credit_card"
  }'
```

### 11. Create Review
```bash
curl -X POST http://localhost:5000/api/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <student_token>" \
  -d '{
    "menuItemId": "<menu_item_id>",
    "rating": 5,
    "comment": "Amazing food! Highly recommended."
  }'
```

## Testing Flow

1. **Setup Database:** Make sure PostgreSQL is running and database is created
2. **Start Backend:** `cd backend && npm start`
3. **Register Users:** Use registration endpoints to create test accounts
4. **Login:** Get JWT tokens for both student and owner
5. **Test Features:** 
   - Owner creates menu items
   - Student browses menu and places orders
   - Student makes payments
   - Student leaves reviews
   - Owner manages orders

## Important Notes

- All passwords are hashed using bcrypt
- JWT tokens expire after 24 hours
- Database connection required for full functionality
- Mock payment system generates fake transaction IDs
- All API responses include proper error handling

## Database Setup Required

Before testing, ensure:
1. PostgreSQL is installed and running
2. Database `unieats` is created
3. Update `.env` with correct database credentials
4. Run `npx prisma migrate dev --name init` to create tables
