# Weather Alert System 🌤️

A distributed full-stack weather alert system built for the Tomorrow.io Engineering Challenge. This application allows users to view real-time weather data, create personalized weather alerts, and monitor alert statuses with 3-day forecast analysis.

## 🎯 Features

### 1. Weather Information

- View current weather conditions for any location
- Display multiple weather parameters: temperature, wind speed, humidity, precipitation
- Support for both city selection and custom coordinates
- Real-time data from Tomorrow.io API

### 2. Alert Management

- Create personalized weather alerts with custom conditions
- Support for multiple weather parameters (temperature, wind speed, humidity, precipitation)
- Flexible operators: greater than, less than, equals
- Full CRUD operations for alerts

### 3. Alert Status & Monitoring

- Real-time alert status (triggered/not triggered)
- Current weather value display for each alert
- 3-day forecast analysis showing when alerts will trigger
- Background worker that evaluates alerts every 5 minutes
- Alert history tracking

## 🏗️ Architecture

This is a **distributed microservices architecture** with four independent services:

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Browser                          │
│                    React + TypeScript                       │
│                      (Port 3000)                            │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/REST
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                    API Server (Backend)                     │
│              Node.js + Express + TypeScript                 │
│                      (Port 8000)                            │
│  - Weather data integration (Tomorrow.io)                   │
│  - Alert CRUD operations                                    │
│  - Forecast analysis                                        │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
               │ Prisma ORM                   │ Shared DB
               ↓                              ↓
┌──────────────────────────┐   ┌─────────────────────────────┐
│   Alert Worker Service   │   │   SQLite Database           │
│  Node.js + TypeScript    │   │      (dev.db)               │
│                          │   │                             │
│ - Periodic evaluation    │←──│ - Users                     │
│ - Every 5 minutes        │   │ - Alerts                    │
│ - Updates alert status   │   │ - Alert History             │
└──────────────────────────┘   └─────────────────────────────┘
```

### Services

1. **Frontend** (`/frontend`) - React SPA

   - Modern, responsive UI
   - Real-time weather display
   - Alert management interface
   - TypeScript for type safety

2. **Backend API** (`/backend`) - Express REST API

   - RESTful endpoints for weather and alerts
   - Tomorrow.io API integration
   - Prisma ORM for database access
   - Input validation and error handling

3. **Worker Service** (`/worker`) - Background processor

   - Runs independently from API
   - Periodic alert evaluation (configurable interval)
   - Updates alert status in database
   - Logs triggered alerts

4. **Database** - SQLite (development)

   - Stores users, alerts, and alert history
   - File-based, zero setup required
   - Relational schema with foreign keys
   - Easy to switch to PostgreSQL for production

5. **Shared Package** (`/shared`) - TypeScript types
   - Common interfaces shared across services
   - Ensures type safety end-to-end
   - Single source of truth for data models

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router
- **Backend**: Node.js, Express, TypeScript, Prisma ORM
- **Worker**: Node.js, TypeScript
- **Database**: SQLite (development) / PostgreSQL (production)
- **API Integration**: Tomorrow.io Weather API
- **Build Tool**: npm workspaces (monorepo)

## 💾 Database Choice

This project uses **SQLite** for development and **PostgreSQL** for production:

### Development (SQLite)

- ✅ **Zero setup** - No database server installation required
- ✅ **File-based** - Single `dev.db` file, easy to backup/reset
- ✅ **Perfect for demos** - Runs immediately, no configuration needed
- ✅ **Portable** - Database travels with the code
- ✅ **Fast** - Instant startup, no connection overhead

### Production (PostgreSQL)

- 🚀 **Scalability** - Better for multi-user, high-traffic scenarios
- 🔧 **Native JSON** - Built-in JSON/JSONB support for complex data
- 🔒 **Advanced features** - Better concurrency, transactions, and constraints
- ☁️ **Cloud-ready** - Easy deployment to Heroku, AWS, Vercel, etc.

**For interviewing/testing**: SQLite removes all database setup friction, letting reviewers focus on the code quality and features.

**For production deployment**: Simply update the `DATABASE_URL` in `.env` to a PostgreSQL connection string, and Prisma handles the rest.

## 📋 Prerequisites

- Node.js 18+ and npm
- Tomorrow.io API key ([Get it free here](https://www.tomorrow.io/))

**That's it!** No Docker, no PostgreSQL installation needed.

## 🚀 Quick Start (5 minutes)

### Step 1: Clone and Install

```bash
git clone <repository-url>
cd weather-alert-system
npm install
```

### Step 2: Configure Environment

```bash
# Copy the example environment file
cp backend/.env.example backend/.env

# Edit backend/.env and add your Tomorrow.io API key
# TOMORROW_IO_API_KEY=your_actual_api_key_here
```

### Step 3: Initialize Database

```bash
cd backend
npx prisma migrate dev
npx prisma generate
cd ..
```

### Step 4: Start the Application

Open **two terminal windows**:

**Terminal 1 - Backend API:**

```bash
cd backend
npm run dev
```

Backend will run on http://localhost:8000

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

Frontend will run on http://localhost:3000

### Step 5: Login and Test! 🎉

1. Open http://localhost:3000 in your browser
2. Click **"Try Demo Account"** for instant access
3. Or enter any email to create your own workspace
4. Start creating weather alerts!

### Step 6: Enable Location Access (Optional) 📍

The Weather page automatically detects your location to show local weather data. If you see a location permission error:

**Chrome/Edge:**

1. Click the 🔒 lock icon in the address bar
2. Find "Location" permission
3. Select "Allow"
4. Refresh the page

**Firefox:**

1. Click the 🛡️ shield icon in the address bar
2. Click "Permissions"
3. Enable "Access Your Location"
4. Refresh the page

**Safari:**

1. Go to Safari → Settings → Websites → Location
2. Find `localhost:3000`
3. Select "Allow"
4. Refresh the page

**Note:** If you don't enable location access, you can still use the app by:

- Selecting a popular city (New York, London, Tokyo, etc.)
- Entering custom coordinates manually

## 🔧 Development Setup (Alternative)

If you prefer to run everything separately:

### 1. Install Dependencies

```bash
npm install
```

### 2. Build Shared Package

```bash
npm run build --workspace=shared
```

### 3. Setup Database

```bash
cd backend
npx prisma migrate dev
npx prisma generate
cd ..
```

### 4. Start Backend

```bash
cd backend
npm run dev
```

### 5. Start Frontend

```bash
cd frontend
npm run dev
```

### 6. (Optional) Start Background Worker

The worker evaluates alerts every 5 minutes:

```bash
cd worker
npm run dev
```

## 🧪 Viewing the Database

You can inspect the SQLite database using Prisma Studio:

```bash
cd backend
npx prisma studio
```

This opens a web interface at http://localhost:5555 where you can:

- View all users, alerts, and alert history
- Manually edit data
- Test database queries

## 🎯 Authentication

The app uses a **Demo Login** system perfect for testing:

- **Try Demo Account**: One-click login with `demo@weatheralert.com`
- **Custom Email**: Enter any email to create your own isolated workspace
- **No passwords needed**: Simplified auth for demo purposes
- **Data isolation**: Each user sees only their own alerts

**For production**, this would be replaced with:

- OAuth (Google/GitHub) for social login
- JWT tokens for session management
- Proper password hashing and security

## 📡 API Documentation

### Weather Endpoints

**GET /api/weather/current**

- Get current weather for a location
- Query params: `latitude`, `longitude`, `name` (optional)

**GET /api/weather/forecast**

- Get 3-day forecast for a location
- Query params: `latitude`, `longitude`, `name` (optional)

### Alert Endpoints

**GET /api/alerts**

- Get all alerts for the user

**POST /api/alerts**

- Create a new alert
- Body: `{ name, location, condition, operator, threshold }`

**GET /api/alerts/:id**

- Get a specific alert

**PUT /api/alerts/:id**

- Update an alert
- Body: Partial alert data

**DELETE /api/alerts/:id**

- Delete an alert

**GET /api/alerts/:id/forecast**

- Get alert with 3-day forecast analysis

**GET /api/alerts/:id/history**

- Get alert trigger history

**POST /api/alerts/:id/evaluate**

- Manually trigger alert evaluation

## 🗄️ Database Schema

```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  createdAt DateTime @default(now())
  alerts    Alert[]
}

model Alert {
  id            String   @id @default(uuid())
  userId        String
  name          String
  location      Json     // { latitude, longitude, name? }
  condition     String   // temperature | windSpeed | humidity | precipitation
  operator      String   // greater_than | less_than | equals
  threshold     Float
  currentStatus String   @default("not_triggered")
  currentValue  Float?
  lastChecked   DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  history       AlertHistory[]
}

model AlertHistory {
  id          String   @id @default(uuid())
  alertId     String
  triggeredAt DateTime @default(now())
  value       Float
  condition   String
  threshold   Float
}
```

## 🎨 Design Decisions & Trade-offs

### Architecture Decisions

1. **Monorepo with npm workspaces**

   - ✅ Easy type sharing between services
   - ✅ Simplified dependency management
   - ✅ Single repository for reviewers
   - ⚠️ In production, might split into separate repos for team ownership

2. **Distributed services architecture**

   - ✅ Services can scale independently
   - ✅ Worker can run on separate schedule

3. **PostgreSQL + Prisma ORM**

   - ✅ Type-safe database access
   - ✅ Great developer experience
   - ✅ Automatic migrations

4. **Polling-based worker instead of webhooks**

   - ✅ Simpler to implement and test
   - ✅ No need for public endpoint
   - ✅ Configurable check interval

5. **Simplified Authentication**

   - Uses a single mock user for demo purposes
   - In production: Implement proper JWT/session auth, user registration, password hashing

6. **No Notification System**

   - In production: Will add email/SMS/push notifications when alerts trigger

7. **Limited Error Recovery**

   - Basic error handling in place
   - In production: Add retry logic, circuit breakers, dead letter queues

8. **No Rate Limiting**

   - Tomorrow.io API calls are not rate-limited
   - In production: Implement caching and rate limiting

9. **Basic Frontend Styling**
   - Custom CSS for clean, modern UI
   - In production: Consider UI library (Material-UI, Tailwind, etc.)

## 🔧 Configuration

Environment variables (`.env`):

```bash
# Tomorrow.io API Key (REQUIRED)
TOMORROW_IO_API_KEY=your_api_key_here

# Backend (Optional - defaults shown)
PORT=8000

# Worker (Optional - defaults shown)
ALERT_CHECK_INTERVAL_MINUTES=5
```

## 🧪 Testing

Manual testing steps:

1. **Weather View**

   - Select a city from predefined options
   - Enter custom coordinates
   - Verify weather data displays correctly

2. **Create Alert**

   - Create an alert with realistic threshold
   - Verify alert appears in list

3. **Alert Status**

   - Wait for worker to evaluate (or trigger manually)
   - Check alert status updates

4. **Forecast Analysis**

   - View alert detail page
   - Verify 3-day forecast shows trigger predictions

5. **Alert Management**
   - Edit an alert
   - Delete an alert

## 📦 Production Deployment

For production deployment, consider:

1. **Environment**

   - Use managed PostgreSQL (AWS RDS, Google Cloud SQL)
   - Deploy services to Kubernetes or container platform
   - Set up proper environment variables and secrets

2. **Scaling**

   - Add horizontal pod autoscaling for backend
   - Run multiple worker instances with distributed locking
   - Add Redis for caching weather API responses

3. **Monitoring**

   - Add application monitoring (DataDog, New Relic)
   - Set up logging aggregation (ELK stack)
   - Configure alerts for system health

4. **Security**
   - Implement proper authentication (Auth0, OAuth)
   - Add rate limiting and DDoS protection
   - Use HTTPS everywhere
   - Validate and sanitize all inputs

## 🤔 Future Enhancements

- User authentication and multi-tenancy
- Push notifications when alerts trigger
- Alert templates and sharing
- Historical weather data visualization
- Mobile app (React Native)
- Alert groups and bulk operations
- Webhook integration for custom actions
- Weather maps and visualizations
- Machine learning for pattern detection

## 📝 Notes

- The system uses metric units (Celsius, m/s, mm) by default
- Weather data is cached for 5 minutes to reduce API calls
- Alert evaluation runs every 5 minutes (configurable)
- Forecast analysis shows the next 72 hours of data

## 👤 Author

This project was created as a take-home assignment for Tomorrow.io's Full-Stack Engineer position.

## 📄 License

MIT
