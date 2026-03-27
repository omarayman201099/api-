# Cleaning Store Enterprise API Documentation v2.0

## Overview
**Enterprise-grade backend for cleaning products store dashboard.**

- **Base URL**: `http://localhost:3000/api`
- **Version**: 2.0.0
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JWT Bearer token (`Authorization: Bearer <token>`)
  - Roles: `superadmin`, `admin`, `manager`, `customer`
- **Rate Limiting**: Applied to all /api/* endpoints
- **File Uploads**: Multer for product images (`multipart/form-data`)
- **Responses**: Standardized `{ success: bool, message: str, data: any?, errors: []? }`
- **Pagination**: Query params `?page=1&amp;limit=20&amp;sort=-createdAt`

## Authentication &amp; Users

### Admin Registration
```
POST /api/auth/register
```
**Auth**: Public  
**Body**:
```json
{
  "username": "admin1" (str min3 max30),
  "email": "admin@example.com",
  "password": "pass123" (min6),
  "phone": "+1234567890" (opt)
}
```
**Responses**:
- 201: `{success:true, message:"Admin registered", data:{user, token}}`

### Admin Login
```
POST /api/auth/login
```
**Body**:
```json
{
  "username": "admin1", 
  "password": "pass123"
}
```
**Responses**:
- 200: `{success:true, data:{token, user:{id,username,email,role}}}`
- 401: `{success:false, message:"Invalid credentials"}`

### Customer Registration/Login similar ( /api/auth/customers/register | login )

### Get Profile
```
GET /api/auth/me
```
**Auth**: `admin`/`customer`  
**Responses**: 200 user profile (no password)

**Other auth**: POST /api/auth/refresh-token, POST /api/auth/logout

## Products

| Method | Path | Auth | Query | Body |
|--------|------|------|-------|------|
| GET | /api/products | Public | `category`, `page`, `limit`, `sort`, `showOutOfStock` | - |
| GET | /api/products/:id | Public | - | - |
| POST | /api/products | admin | - | `productSchema` + image file |
| PUT | /api/products/:id | admin | - | `productUpdateSchema` + image? |
| DELETE | /api/products/:id | admin | - | - |

**Product Schema** (create):
```json
{
  "name": "Cleaning Spray" (req),
  "description": "..." (opt),
  "price": 12.99 (req >0),
  "category": "sprays" (req),
  "stock": 50 (default 0)
}
```
**Response Example**:
```json
{
  "success": true,
  "message": "Products retrieved",
  "data": [{
    "id": "ObjectId",
    "name": "Cleaning Spray",
    "price": 12.99,
    "stock": 50,
    "image": "/uploads/abc.jpg",
    "isLowStock": false
  }]
}
```

## Categories

Similar CRUD:

| Method | Path | Auth | Body |
|--------|------|------|------|
| GET | /api/categories | Public | - |
| GET | /api/categories/:id | Public | - |
| POST | /api/categories | admin | `{name:req, description:opt}` |
| PUT | /api/categories/:id | admin | `{name,description}` |
| DELETE | /api/categories/:id | admin | - |

## Orders

| Method | Path | Auth | Body |
|--------|------|------|------|
| GET | /api/orders | admin | `pagination` |
| GET | /api/orders/:id | admin | - |
| POST | /api/orders | customer/public? | `orderSchema` |
| PUT | /api/orders/:id/status | admin | `{status: "pending|delivered|...", note:?}` |
| DELETE | /api/orders/:id | superadmin | - |

**Order Schema**:
```json
{
  "customerName": "John Doe",
  "customerEmail": "john@example.com",
  "address": "123 St",
  "items": [{"id":"prodId", "name":"Spray", "quantity":2, "price":12.99}],
  "couponCode": "SAVE10" (opt)
}
```

Customer orders: GET /api/customers/orders (customer auth)

## Coupons

| Method | Path | Auth | Body |
|--------|------|------|------|
| GET | /api/coupons/validate/:code | Public | - |
| GET | /api/coupons | admin | `pagination` |
| POST | /api/coupons | admin | `couponSchema` |
| ... | ... | ... | ... |

**Coupon Schema** complex (code, discountType:percentage/fixed, dates, limits)

## Stats (Admin Dashboard)

| Method | Path | Auth |
|--------|------|------|
| GET | /api/stats | admin/manager |
| GET | /api/stats/low-stock | admin/manager |

Returns dashboard metrics, low stock products.

## Health &amp; Utils

- `GET /api/health`: `{status:"ok", uptime}`
- `GET /`: Backend running message
- `GET /admin`: Admin HTML dashboard
- `GET /uploads/*`: Static images

## Error Responses

```
400 Validation: {success:false, message:"Validation error", errors:[{field:"name", message:"..."}]}
401 Unauthorized: {success:false, message:"No token provided"}
403 Forbidden: {success:false, message:"Insufficient permissions"}
404 Not Found: {success:false, message:"Not found"}
500 Server: {success:false, message:"Internal error"}
```

## Models Schemas (MongoDB)

**Product**:
- name:str, description:str, price:num, category:str, stock:num, image:str, isActive:bool, timestamps

**Order**:
- customer details, items:array, totalAmount, status, couponUsed, timestamps

Similar for Category, Coupon, Customer, Admin (separate collections).

## Running the API

```bash
npm install
npm start  # or npm run dev (nodemon)
```

**Env vars**: JWT_SECRET, MONGO_URI, REDIS_URL (optional)

## Rate Limits &amp; Security
- Helmet CSP
- CORS configured
- Input validation (Joi)
- Auth middleware
- File upload limits

---
*Generated by BLACKBOXAI - Last updated: $(date)*
