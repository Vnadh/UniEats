# UniEats Integration & Testing Guide

## 🚀 System Status

### ✅ Backend Server
- **URL:** http://localhost:5000
- **Status:** RUNNING
- **API:** All endpoints accessible

### ✅ Frontend Server  
- **URL:** http://localhost:3000
- **Status:** RUNNING
- **UI:** All pages accessible

## 📋 Complete Testing Flow

### 1. Database Setup (Required for Full Testing)

```bash
# Install PostgreSQL (if not installed)
# Ubuntu/Debian: sudo apt-get install postgresql postgresql-contrib
# macOS: brew install postgresql
# Windows: Download from postgresql.org

# Start PostgreSQL service
sudo service postgresql start  # Linux
brew services start postgresql  # macOS

# Create database
sudo -u postgres createdb unieats

# Update database credentials in .env files
# Backend: /backend/.env
# Frontend: /frontend/.env.local
```

### 2. Database Migration

```bash
cd /path/to/UniEats
npx prisma migrate dev --name init
npx prisma generate
```

### 3. Start Both Servers

```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend  
cd frontend
npm run dev
```

## 🧪 Full Application Testing

### Test User Registration

1. **Open:** http://localhost:3000/register
2. **Fill Registration Form:**
   - Email: `student@unieats.com`
   - Password: `student123`
   - Name: `Student User`
   - Role: `STUDENT`
   - Phone: `+1234567890`
3. **Expected:** Redirect to dashboard with success message

### Test Restaurant Owner Registration

1. **Open:** http://localhost:3000/register
2. **Fill Registration Form:**
   - Email: `owner@unieats.com`
   - Password: `owner123`
   - Name: `Restaurant Owner`
   - Role: `OWNER`
   - Phone: `+0987654321`
3. **Expected:** Redirect to owner dashboard

### Test Login Flow

1. **Open:** http://localhost:3000/login
2. **Login as Student:**
   - Email: `student@unieats.com`
   - Password: `student123`
3. **Expected:** Redirect to student dashboard

### Test Menu Management (Owner)

1. **Login as Restaurant Owner**
2. **Navigate to:** http://localhost:3000/manage-menu
3. **Add Menu Item:**
   - Name: `Classic Burger`
   - Description: `Juicy beef burger with lettuce and tomato`
   - Price: `9.99`
   - Category: `Fast Food`
4. **Expected:** Menu item added successfully

### Test Menu Browsing (Student)

1. **Login as Student**
2. **Navigate to:** http://localhost:3000/menu
3. **Expected:** See menu items with search and filter options

### Test Shopping Cart

1. **From menu page, click "Add to Cart" on items**
2. **Navigate to:** http://localhost:3000/cart
3. **Expected:** Cart shows added items with quantities and total

### Test Order Placement

1. **From cart page, click "Proceed to Checkout"**
2. **Expected:** Order created, redirect to order details
3. **Check:** http://localhost:3000/orders to see order history

### Test Payment Processing

1. **From order details, click "Pay Now"**
2. **Expected:** Mock payment processed, order status updated

### Test Review System

1. **From completed orders, leave reviews**
2. **Expected:** Reviews appear on menu items

## 🔧 API Testing (Manual)

### Test Authentication Endpoints

```bash
# Register Student
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@unieats.com",
    "password": "student123",
    "name": "Student User",
    "role": "STUDENT"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@unieats.com",
    "password": "student123"
  }'

# Get Profile (replace TOKEN with actual JWT)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

### Test Menu Endpoints

```bash
# Get Menu Items
curl -X GET http://localhost:5000/api/menu

# Create Menu Item (OWNER only)
curl -X POST http://localhost:5000/api/menu \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer OWNER_TOKEN" \
  -d '{
    "name": "Pizza",
    "description": "Delicious pizza",
    "price": 12.99,
    "category": "Italian"
  }'
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running
   - Check DATABASE_URL in .env files
   - Verify database exists: `sudo -u postgres psql -l`

2. **Frontend 404 Errors**
   - Ensure Next.js dev server is running
   - Check file names and routes
   - Restart dev server if needed

3. **Backend API Errors**
   - Ensure Express server is running
   - Check port conflicts
   - Verify environment variables

4. **CORS Issues**
   - Backend should allow frontend origin
   - Check CORS middleware configuration

5. **JWT Token Issues**
   - Clear browser localStorage
   - Check JWT_SECRET in backend .env
   - Verify token expiration

### Reset Database

```bash
# Reset database (WARNING: Deletes all data)
npx prisma migrate reset
npx prisma migrate dev --name init
```

### Clear Cache

```bash
# Frontend
cd frontend
rm -rf .next
npm run dev

# Backend
cd backend
rm -rf node_modules
npm install
npm start
```

## 📱 Browser Testing

### Recommended Browsers
- Chrome (Latest)
- Firefox (Latest)
- Safari (Latest)
- Edge (Latest)

### Mobile Testing
- Chrome DevTools Mobile View
- Actual iOS/Android devices
- Responsive design testing

## 🚀 Production Deployment

### Environment Variables

```bash
# Backend .env
DATABASE_URL="postgresql://user:password@host:5432/unieats"
JWT_SECRET="secure-random-string"
NODE_ENV=production
PORT=5000

# Frontend .env.local
NEXT_PUBLIC_API_URL="https://your-backend-url.com"
```

### Build Commands

```bash
# Frontend Build
cd frontend
npm run build
npm start

# Backend Production
cd backend
npm start
```

## ✅ Success Criteria

- [ ] Both servers start without errors
- [ ] User registration works
- [ ] Login/logout functionality works
- [ ] Menu items can be created (owner)
- [ ] Menu browsing works (student)
- [ ] Shopping cart functions correctly
- [ ] Order placement works
- [ ] Payment processing completes
- [ ] Order status updates work
- [ ] Review system functions
- [ ] Responsive design works on mobile

## 📞 Support

If you encounter issues:

1. Check server logs for errors
2. Verify database connection
3. Test API endpoints manually
4. Check browser console for JavaScript errors
5. Ensure all dependencies are installed

## 🎯 Next Steps

Once integration testing is complete:

1. Deploy to staging environment
2. Conduct user acceptance testing
3. Performance optimization
4. Security audit
5. Production deployment

---

**UniEats Integration Complete! 🍕✨**
