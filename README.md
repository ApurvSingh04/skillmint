# SkillMint - Freelance Service Marketplace API

**Freshly Minted Talent, Ready to Work**

A full-featured RESTful API for a freelance service marketplace built with Node.js, Express, PostgreSQL, and Prisma ORM.

## Features

- **JWT Authentication** with role-based access control
- **User Management** - Register as client or freelancer  
- **Service Marketplace** - Freelancers can create and manage services
- **Order System** - Clients can place orders with status tracking
- **Review System** - Clients can review completed orders
- **Input Validation** using Zod
- **Comprehensive Error Handling**
- **Database Relations** with Prisma ORM

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL  
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Security**: bcrypt
- **Validation**: Zod
- **Security**: Helmet, CORS, Rate Limiting


## Database Schema

```prisma
User (Client/Freelancer)
├── Services (1:many)
├── Orders (1:many) 
└── Reviews (1:many)

Service
├── Orders (1:many)
└── Reviews (1:many)

Order (1:1 with Review)
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Services  
- `GET /api/services` - List all services
- `POST /api/services` - Create service (freelancer only)
- `GET /api/services/:id` - Get service details
- `PATCH /api/services/:id` - Update service (owner only)
- `DELETE /api/services/:id` - Delete service (owner only)

### Orders
- `POST /api/orders` - Place order (client only)
- `GET /api/orders` - Get user orders
- `GET /api/orders/freelancer` - Get freelancer orders
- `PATCH /api/orders/:id` - Update order status

### Reviews
- `POST /api/reviews` - Create review (completed orders only)
- `GET /api/services/:id/reviews` - Get service reviews

**Freelancer Account:**
- Email: `soham@freelancer.com`
- Password: `password123`

**Client Account:**  
- Email: `abhay@client.com`
- Password: `password123`

## 🗂 Project Structure

```
skillmint-api/
├── controllers/        # Route handlers
├── middlewares/        # Custom middleware
├── routes/            # API routes
├── prisma/            # Database schema & migrations
├── utils/             # Utility functions
├── app.js             # Express app configuration
├── server.js          # Server entry point
└── .env.example       # Environment template
```

## Author
Built by Apurva Kumar Singh

---