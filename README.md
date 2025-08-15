# SkillMint - Freelance Service Marketplace API

## 🚀 Project Overview

SkillMint is a RESTful backend API for a freelance service marketplace, similar to Fiverr. It allows users to register as clients or freelancers, where freelancers can create services, clients can browse and order services, and both can manage orders and reviews.

## ✨ Features

- **User Authentication**: JWT-based authentication with role-based access control
- **User Roles**: Client and Freelancer roles with specific permissions
- **Service Management**: Freelancers can create, update, and delete their services
- **Order System**: Clients can place orders and track their status
- **Review System**: Clients can review completed orders
- **Secure**: Password hashing with bcrypt, input validation with Zod
- **Database**: PostgreSQL with Prisma ORM

## 🛠 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Validation**: Zod
- **Environment**: dotenv
- **Dev Tools**: nodemon

## 📁 Project Structure

```
skillmint-api/
├── controllers/          # Route controllers
│   ├── authController.js
│   ├── serviceController.js
│   ├── orderController.js
│   └── reviewController.js
├── middlewares/          # Custom middleware
│   ├── auth.js
│   └── errorHandler.js
├── routes/              # API routes
│   ├── authRoutes.js
│   ├── serviceRoutes.js
│   ├── orderRoutes.js
│   └── reviewRoutes.js
├── prisma/              # Database schema and migrations
│   ├── schema.prisma
│   └── seed.js
├── utils/               # Utility functions
│   ├── validation.js
│   └── jwt.js
├── app.js               # Express app configuration
├── server.js            # Server startup
└── .env                 # Environment variables
```

## 🏗 Database Schema

### User Model
- `id`: Unique identifier
- `name`: User's full name
- `email`: User's email (unique)
- `password`: Hashed password
- `role`: Either 'client' or 'freelancer'
- `createdAt`, `updatedAt`: Timestamps

### Service Model
- `id`: Unique identifier
- `title`: Service title
- `description`: Detailed description
- `price`: Service price
- `freelancerId`: Reference to freelancer
- `createdAt`, `updatedAt`: Timestamps

### Order Model
- `id`: Unique identifier
- `clientId`: Reference to client
- `serviceId`: Reference to service
- `status`: 'pending', 'in_progress', or 'completed'
- `createdAt`, `updatedAt`: Timestamps

### Review Model
- `id`: Unique identifier
- `rating`: 1-5 star rating
- `comment`: Optional review comment
- `serviceId`: Reference to service
- `clientId`: Reference to client
- `orderId`: Reference to order
- `createdAt`: Timestamp

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd skillmint-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/skillmint_db?schema=public"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   JWT_EXPIRES_IN="7d"
   PORT=3000
   NODE_ENV="development"
   CORS_ORIGIN="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run database migrations
   npm run db:migrate
   
   # Seed the database with sample data
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3000`

## 📚 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | User login | Public |
| GET | `/me` | Get current user profile | Protected |

### Service Routes (`/api/services`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/` | List all services (with pagination) | Public |
| GET | `/:id` | Get service by ID | Public |
| POST | `/` | Create new service | Freelancer only |
| PATCH | `/:id` | Update service | Freelancer only (own service) |
| DELETE | `/:id` | Delete service | Freelancer only (own service) |

### Order Routes (`/api/orders`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/` | Create new order | Client only |
| GET | `/` | Get user's orders | Protected |
| GET | `/:id` | Get order by ID | Protected (own order) |
| GET | `/freelancer/orders` | Get freelancer's orders | Freelancer only |
| PATCH | `/:id/status` | Update order status | Freelancer only |

### Review Routes (`/api/reviews`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/` | Create review | Client only (completed order) |
| GET | `/services/:id/reviews` | Get service reviews | Public |
| GET | `/my-reviews` | Get user's reviews | Client only |
| PATCH | `/:id` | Update review | Client only (own review) |
| DELETE | `/:id` | Delete review | Client only (own review) |

## 🔧 Available Scripts

```bash
# Start production server
npm start

# Start development server with auto-reload
npm run dev

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Open Prisma Studio (database GUI)
npm run db:studio

# Seed database with sample data
npm run db:seed

# Reset database (caution: deletes all data)
npm run db:reset
```

## 📋 Sample Data

After running `npm run db:seed`, you'll have these test accounts:

**Freelancers:**
- john.freelancer@example.com / password123
- jane.freelancer@example.com / password123

**Clients:**
- alice.client@example.com / password123
- bob.client@example.com / password123

## 🔒 Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer your-jwt-token
```

## 📝 Request/Response Examples

### Register a new user
```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "freelancer"
}
```

### Create a new service
```bash
POST /api/services
Authorization: Bearer your-jwt-token
Content-Type: application/json

{
  "title": "Professional Logo Design",
  "description": "I will create a modern logo for your business",
  "price": 50.00
}
```

### Place an order
```bash
POST /api/orders
Authorization: Bearer your-jwt-token
Content-Type: application/json

{
  "serviceId": "service-id-here"
}
```

## 🔍 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [] // Validation errors if applicable
}
```

Common HTTP status codes:
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (invalid/missing token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (duplicate resource)
- `500`: Internal Server Error

## 🧪 Testing

You can test the API using:
- **Postman**: Import the endpoints and test manually
- **cURL**: Use command line to test endpoints
- **Thunder Client**: VS Code extension for API testing

Example cURL request:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","role":"client"}'
```

## 🚀 Deployment

1. Set up PostgreSQL database on your hosting platform
2. Update `DATABASE_URL` in environment variables
3. Set `NODE_ENV=production`
4. Use a strong `JWT_SECRET`
5. Run migrations: `npm run db:migrate`
6. Start the server: `npm start`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support or questions, please contact [your-email@example.com]

---

**SkillMint** - Freshly Minted Talent, Ready to Work! 🌟
