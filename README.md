# Jira-like Board Application

A simplified Jira-like project management system built with vanilla Node.js and MySQL. This application provides essential task management functionality with role-based access control and session-based authentication.

## How to Run the Application

### Prerequisites
- Node.js (>=14.0.0)
- MySQL (>=8.0)
- npm (>=6.0.0)

### Installation Steps
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd jira-like-board
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=sh_db
   DB_USER=root
   DB_PASSWORD=your_password
   ```

4. **Start the application**
   ```bash
   # Development mode (with auto-restart)
   npm run dev

   # Production mode
   npm start
   ```

5. **Access the application**
   - Server will be running at: `http://localhost:3000`
   - Database tables will be created automatically on startup
   - **Default users are created automatically** (see below)

## How to Run Tests

Coming soon.

## Database Setup

### Automatic Setup
The application automatically creates and initializes the database tables on startup. No manual database setup is required.

**Important**: Every time the server starts, it **drops all existing data** and recreates the database with fresh tables and default users.

### Default Users
Two default users are automatically created on every server startup:

| Role | Username | Email | Password |
|------|----------|-------|----------|
| **Manager** | `manager` | `manager@company.com` | `password123` |
| **Technician** | `tech1` | `tech1@company.com` | `password123` |

**Quick Start Login:**
```bash
# Login as Manager
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "manager@company.com", "password": "password123"}'

# Login as Technician
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "tech1@company.com", "password": "password123"}'
```

### Database Schema

#### Users Table
```sql
- id: INT AUTO_INCREMENT PRIMARY KEY
- name: VARCHAR(255) NOT NULL
- email: VARCHAR(255) UNIQUE NOT NULL
- password: VARCHAR(255) NOT NULL -- Bcrypt hashed password
- role: ENUM('technician', 'manager') DEFAULT 'technician'
- tasks: JSON DEFAULT (JSON_ARRAY()) -- Array of task IDs
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

#### Tasks Table
```sql
- id: INT AUTO_INCREMENT PRIMARY KEY
- title: VARCHAR(255) NOT NULL
- description: TEXT
- priority: ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium'
- status: ENUM('backlog', 'todo', 'in_progress', 'review', 'done') DEFAULT 'backlog'
- created_by: INT NOT NULL REFERENCES users(id) ON DELETE CASCADE
- assigned_to: INT REFERENCES users(id) ON DELETE SET NULL
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

#### Notifications Table
```sql
- id: INT AUTO_INCREMENT PRIMARY KEY
- title: VARCHAR(255) NOT NULL
- description: TEXT
- status: ENUM('new', 'read') DEFAULT 'new'
- user_id: INT NOT NULL REFERENCES users(id) ON DELETE CASCADE
- target_url: VARCHAR(500)
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- updated_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```


# API Documentation

## Endpoint Descriptions

### Authentication Endpoints (No Auth Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | User login with email/password |
| POST | `/auth/logout` | User logout (requires Bearer token) |

### User Management Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/users` | Get all users with optional role filter | Yes |
| GET | `/users/:id` | Get user by ID | Yes |
| POST | `/users` | Create new user (registration) | No |
| PATCH | `/users/:id` | Update user details | Yes |
| DELETE | `/users/:id` | Delete user (Manager only) | Yes |

### Task Management Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/tasks` | Get all tasks with optional filters | Yes |
| GET | `/tasks/:id` | Get task by ID | Yes |
| POST | `/tasks` | Create new task (Technician only) | Yes |
| PATCH | `/tasks/:id` | Update task | Yes |
| DELETE | `/tasks/:id` | Delete task (Manager only) | Yes |

### Notification Management Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/notifications` | Get all notifications with filters | Yes |
| GET | `/notifications/:id` | Get notification by ID | Yes |
| POST | `/notifications` | Create new notification | Yes |
| PATCH | `/notifications/:id` | Update notification | Yes |
| DELETE | `/notifications/:id` | Delete notification | Yes |
| PATCH | `/notifications/:id/read` | Mark notification as read | Yes |

### Query Parameters
- **GET /tasks**: `status`, `priority`, `createdBy`, `assignedTo`
- **GET /notifications**: `userId`, `status`
- **GET /users**: `role`

## Request/Response Examples

### Authentication Flow
```bash
# 1. Login with Default Technician User
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "tech1@company.com",
    "password": "password123"
  }'

# Response:
{
  "success": true,
  "data": {
    "sessionToken": "a83eee03f98bd5ee61985caadcf43334ce485ffb685c10c6b966fdec01cacec1",
    "user": {
      "id": 2,
      "name": "tech1",
      "email": "tech1@company.com",
      "role": "technician"
    }
  }
}


# 2. Create Task (using Bearer token)
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer a83eee03f98bd5ee61985caadcf43334ce485ffb685c10c6b966fdec01cacec1" \
  -d '{
    "title": "Fix login bug",
    "description": "Users cannot login with special characters",
    "priority": "high",
    "status": "todo"
  }'

# Response:
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Fix login bug",
    "description": "Users cannot login with special characters",
    "priority": "high",
    "status": "todo",
    "createdBy": 2,
    "assignedTo": 2,
    "createdAt": "2025-10-26T15:30:18.000Z"
  }
}

# 3. Logout
curl -X POST http://localhost:3000/auth/logout \
  -H "Authorization: Bearer a83eee03f98bd5ee61985caadcf43334ce485ffb685c10c6b966fdec01cacec1"

# Response:
{
  "success": true,
  "message": "Logout successful"
}
```

### Manager Login Example
```bash
# Login as Manager (can view all tasks, update any task, delete tasks)
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "manager@company.com",
    "password": "password123"
  }'

# Response:
{
  "success": true,
  "data": {
    "sessionToken": "b94fee04g99ce6ff72096dbbddf54445df596gfc796d21d7c077gefd12dbdfd2",
    "user": {
      "id": 1,
      "name": "manager",
      "email": "manager@company.com",
      "role": "manager"
    }
  }
}
```

### Error Responses
```json
// 401 Unauthorized
{
  "success": false,
  "error": "Authentication required. Please login first.",
  "code": "AUTH_REQUIRED"
}

// 403 Forbidden
{
  "success": false,
  "error": "Access denied. Technicians can only update their own profile."
}

// 400 Validation Error
{
  "success": false,
  "error": "Validation failed",
  "details": ["Title must be at least 3 characters long"]
}
```

## Authentication Details

### Session-Based Authentication
The application uses **server-side session management** for secure authentication:

1. **Login Process**:
   - User sends email/password to `/auth/login`
   - Server validates credentials and creates a session
   - Server returns a **session token** (64-character hex string)
   - Client stores the session token

2. **Authentication Process**:
   - Client sends session token in `Authorization: Bearer <token>` header
   - Server validates the session token against in-memory session store
   - Server extracts user ID from session and sets internal headers
   - Request proceeds with user context

3. **Logout Process**:
   - Client sends session token to `/auth/logout`
   - Server destroys the session from memory
   - Session token becomes invalid immediately

### Role-Based Access Control

#### **Technician Role**
- **Create Tasks**: Can create new tasks
- **View Tasks**: Can view only their own tasks (created by them or assigned to them)
- **Update Tasks**: Can update only their own tasks
- **Update Profile**: Can update only their own user profile
- **Delete Tasks**: Cannot delete any tasks
- **Delete Users**: Cannot delete any users

#### **Manager Role**
- **View Tasks**: Can view all tasks in the system
- **Create Tasks**: Cannot create tasks (only technicians can create)
- **Update Tasks**: Can update any task in the system
- **Update Users**: Can update any user profile
- **Delete Tasks**: Can delete any task in the system
- **Delete Users**: Can delete any user
- **Notifications**: Receives notifications when tasks are created by technicians

### Security Features
- **Password Hashing**: Bcrypt with 10 salt rounds
- **Session Validation**: Server-side session store prevents token forgery
- **Automatic Logout**: Sessions destroyed on logout
- **Role-based Permissions**: Granular access control
- **SQL Injection Prevention**: Parameterized queries

## Architecture Choices

### Technology Stack
- **Runtime**: Node.js (vanilla, no frameworks)
- **Database**: MySQL with connection pooling
- **Authentication**: Session-based with in-memory store
- **Password Security**: Bcrypt hashing
- **Architecture Pattern**: Layered architecture (MVC + Services)

### Project Structure
```
src/
├── controllers/           # HTTP request/response handling
│   ├── authController.js
│   ├── userController.js
│   ├── taskController.js
│   └── notificationController.js
├── middleware/           # Validation and authentication
│   ├── authMiddleware.js
│   ├── sessionManager.js
│   ├── userValidation.js
│   ├── taskValidation.js
│   └── notificationValidation.js
├── models/              # Database operations
│   ├── User.js
│   ├── Task.js
│   └── Notification.js
├── routes/              # Route definitions
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── taskRoutes.js
│   └── notificationRoutes.js
└── services/            # Business logic
    ├── userService.js
    ├── taskService.js
    └── notificationService.js
config/
└── database.js          # Database configuration
```

### Design Principles
- **Separation of Concerns**: Each layer has a single responsibility
- **DRY Principle**: Validation logic centralized in middleware
- **Single Responsibility**: Models handle data, Services handle business logic
- **Dependency Injection**: Services inject models, Controllers inject services

## Security Considerations

### Implemented Security Measures
- **Password Security**: Bcrypt hashing with 10 salt rounds
- **Session Management**: Server-side session store prevents client-side tampering
- **SQL Injection Prevention**: All database queries use parameterized statements
- **Role-Based Access Control**: Granular permissions based on user roles
- **Input Validation**: Comprehensive validation on all endpoints
- **Authentication Required**: All sensitive endpoints require valid session tokens
- **Automatic Session Cleanup**: Sessions destroyed on logout

### Security Limitations
- In-memory sessions (not persistent across restarts)
- No rate limiting or brute force protection
- HTTP only (no HTTPS enforcement)
- No session expiration
- No CORS configuration
- No request size limits

### Production Recommendations
- Persistent session storage (Redis/database)
- JWT tokens with expiration
- Rate limiting and request throttling
- HTTPS enforcement
- Secure secret management
- Audit logging

## Trade-offs Made Due to Time Constraints

**Authentication**: Session-based with in-memory storage instead of JWT with Redis for faster implementation.

**Testing**: Manual testing only instead of automated test suite due to time constraints.

**Error Handling**: Basic error messages instead of structured error responses for simplicity.

**Documentation**: README-based instead of interactive Swagger/OpenAPI documentation.

**Framework**: Vanilla Node.js instead of Express.js to demonstrate core concepts.

**Database Design**: JSON arrays for relationships instead of normalized junction tables for simpler implementation.

**Notifications**: Basic system without real-time updates instead of WebSocket implementation.

## Next Steps

- Integration and unit testing
- Swagger for API documentation
- Docker
