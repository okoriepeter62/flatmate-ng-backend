# Flatmate NG Backend

Backend API for **Flatmate NG**, a roommate-finding and shared-accommodation platform designed to connect people seeking compatible roommates and accommodation in Nigeria.

The platform helps users discover potential flatmates based on location, budget, accommodation preferences, lifestyle compatibility and other personal preferences.

Built with Node.js, Express.js, PostgreSQL and Sequelize ORM.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Structure](#api-structure)
- [Authentication](#authentication)
- [Code Formatting](#code-formatting)
- [Team Responsibilities](#team-responsibilities)
- [Git Workflow and Contribution Guidelines](#git-workflow-and-contribution-guidelines)

---

## Project Overview

Flatmate NG provides a platform where individuals can find roommates and shared accommodation while considering lifestyle compatibility and accommodation preferences.

The platform supports two main user types:

- **Room Seeker:** A person looking for a roommate or shared accommodation.
- **Room Haver:** A person who has available accommodation or is looking for someone to share an existing apartment.

Administrators have separate privileges for platform management and moderation.

Users register with their personal information and select their account type after authentication.

## Core Features

The backend is designed to support:

- User registration and authentication.
- JWT access and refresh token management.
- Email verification and phone OTP verification.
- Password recovery and reset.
- User profiles and profile management.
- Lifestyle questionnaires and preferences.
- Accommodation listing and management.
- Roommate matching and compatibility scoring.
- Interests and mutual matching.
- User reporting and blocking.
- Notifications and push notification device management.
- Identity and workplace verification.
- Administrative management and moderation.

Some modules are currently represented by mock API implementations while their real database-backed services are being developed.

---

## Technology Stack

| Technology        | Purpose                           |
| ----------------- | --------------------------------- |
| Node.js           | JavaScript runtime                |
| Express.js        | Backend web framework             |
| PostgreSQL        | Relational database               |
| Sequelize ORM     | Database modelling and migrations |
| JWT               | Authentication and authorization  |
| bcryptjs          | Password hashing                  |
| Express Validator | Request validation                |
| Winston           | Application logging               |
| Helmet            | HTTP security headers             |
| CORS              | Cross-origin resource sharing     |
| Prettier          | Code formatting                   |
| Nodemon           | Development server auto-restart   |

---

## Project Structure

```text
flatmate-ng-backend/
│
├── migrations/                  # Sequelize database migrations
│
├── src/
│   ├── config/                  # Application and database configuration
│   │
│   ├── constants/               # Application constants
│   │
│   ├── middlewares/             # Authentication, validation and error handling
│   │
│   ├── mock/                    # Temporary mock API implementations
│   │
│   ├── models/                  # Sequelize database models and associations
│   │
│   ├── modules/
│   │   ├── accommodations/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── blocks/
│   │   ├── interests/
│   │   ├── lifestyle/
│   │   ├── matching/
│   │   ├── notifications/
│   │   ├── preferences/
│   │   ├── profiles/
│   │   ├── reports/
│   │   └── verifications/
│   │
│   ├── routes/                  # Main API route registration
│   │
│   ├── services/                # Shared application services
│   │
│   ├── utils/                   # Reusable utilities
│   │
│   ├── app.js                   # Express application configuration
│   └── server.js                # Application entry point
│
├── .env.example                 # Environment variable template
├── .prettierignore              # Prettier exclusions
├── .prettierrc.json             # Prettier configuration
├── .sequelizerc                 # Sequelize CLI configuration
├── package.json
├── package-lock.json
├── README.md
└── sequelize.config.cjs         # Sequelize CLI database configuration
```

---

## Getting Started

### Prerequisites

Before setting up the project, ensure you have installed:

- Node.js (LTS version recommended).
- npm.
- PostgreSQL.
- Git.
- Visual Studio Code or another code editor.

### 1. Clone the Repository

```bash
git clone https://github.com/okoriepeter62/flatmate-ng-backend.git
```

### 2. Navigate into the Project

```bash
cd flatmate-ng-backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create your local `.env` file from the example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `.env` and configure your local database credentials and authentication secrets.

Never commit your `.env` file or expose database credentials and secret keys.

---

## Environment Variables

The application uses environment variables for configuration.

| Variable               | Description                          |
| ---------------------- | ------------------------------------ |
| NODE_ENV               | Application environment              |
| PORT                   | Application port                     |
| DATABASE_URL           | PostgreSQL connection URL (optional) |
| DB_HOST                | PostgreSQL host                      |
| DB_PORT                | PostgreSQL port                      |
| DB_NAME                | Database name                        |
| DB_USER                | PostgreSQL username                  |
| DB_PASSWORD            | PostgreSQL password                  |
| JWT_ACCESS_SECRET      | Secret used to sign access tokens    |
| JWT_ACCESS_EXPIRES_IN  | Access token expiration              |
| JWT_REFRESH_EXPIRES_IN | Refresh token expiration             |
| OTP_HASH_SECRET        | Secret used for OTP hashing          |

Refer to `.env.example` for the current environment variable template.

---

## Database Setup

Flatmate NG uses PostgreSQL with Sequelize ORM.

### 1. Create the Database

Create a PostgreSQL database named:

```text
flatmate_ng
```

You can create it using pgAdmin or the PostgreSQL command line.

### 2. Configure Database Credentials

Update your `.env` file with your local PostgreSQL credentials.

Alternatively, configure `DATABASE_URL` if you prefer a connection URL.

### 3. Run Database Migrations

After configuring the database, execute:

```bash
npx sequelize-cli db:migrate
```

This creates the database tables defined by the Sequelize migrations.

### 4. Check Migration Status

```bash
npx sequelize-cli db:migrate:status
```

To undo the most recent migration when necessary:

```bash
npx sequelize-cli db:migrate:undo
```

**Important:** Coordinate database migrations with the team before changing shared database structures. Do not modify migrations that have already been executed; create new migrations for subsequent changes.

---

## Running the Application

### Development Mode

```bash
npm run dev
```

The development server uses Nodemon to restart automatically when files change.

### Production Mode

```bash
npm start
```

The default local API base URL is:

```text
http://localhost:3000/api
```

### Health Check

```http
GET /api/health
```

The health endpoint can be used to verify that the API server is running.

---

## API Structure

All application endpoints use the `/api` prefix.

The API is organized into modules:

| Module         | Responsibility                                                      |
| -------------- | ------------------------------------------------------------------- |
| Auth           | Registration, login, logout, token refresh and account verification |
| Profiles       | User profile management                                             |
| Preferences    | Roommate and accommodation preferences                              |
| Lifestyle      | Lifestyle questionnaire and compatibility information               |
| Accommodations | Accommodation listings and management                               |
| Matching       | Roommate matching and compatibility                                 |
| Interests      | Interest requests and mutual matches                                |
| Blocks         | User blocking                                                       |
| Reports        | User reporting                                                      |
| Notifications  | Notifications and push devices                                      |
| Verifications  | Identity and workplace verification                                 |
| Admin          | Administrative operations                                           |

API responses should follow the agreed API Contract v1.1.

### Pagination

Paginated endpoints use:

```text
?page=1&limit=10
```

Paginated responses should include the requested items and pagination metadata.

---

## Authentication

The authentication module uses JSON Web Tokens (JWT).

Current authentication functionality includes:

- User registration.
- User login.
- Access token generation.
- Refresh token generation and rotation.
- Refresh token revocation.
- Logout.
- Authenticated user retrieval.
- Account type selection.
- Email verification logic.
- Password recovery and reset logic.
- Authentication and role-based middleware.

### Account Types

Users select their account type after registration and login.

Supported account types:

```text
ROOM_SEEKER
ROOM_HAVER
ADMIN
```

Regular users select either `ROOM_SEEKER` or `ROOM_HAVER`.

Administrators are assigned their privileges separately.

---

## Code Formatting

This project uses **Prettier** to maintain consistent code formatting across the development team.

Prettier is installed as a development dependency.

### Format Project Files

```bash
npm run format
```

### Check Formatting Without Modifying Files

```bash
npm run format:check
```

All team members should run the formatting check before committing changes.

The project formatting standards include:

- 2-space indentation.
- Double quotes.
- Semicolons.
- Trailing commas.
- 100-character print width.
- LF line endings.

Configuration is maintained in:

- `.prettierrc.json`
- `.prettierignore`

---

## Team Responsibilities

The backend is developed collaboratively by four team members.

| Team Member | Responsibilities                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------- |
| Person 1    | Backend foundation, database configuration, authentication, JWT, password management and shared database coordination |
| Person 2    | User profiles, preferences, lifestyle questionnaires, accommodations, images and verification submissions             |
| Person 3    | Matching, compatibility scoring, recommendations, interests and mutual matches                                        |
| Person 4    | Reports, blocking, notifications, push-device management and administrative functionality                             |

Each team member is responsible for implementing and testing their assigned modules.

Database changes involving shared models and relationships should be coordinated with Person 1 before implementation.

---

## Git Workflow and Contribution Guidelines

The project follows a feature-branch development workflow.

### Main Branches

| Branch | Purpose                                 |
| ------ | --------------------------------------- |
| `main` | Stable production branch                |
| `dev`  | Main development and integration branch |

### Creating a Feature Branch

Always start from the latest `dev` branch.

```bash
git checkout dev
git pull origin dev
git checkout -b feature/your-feature-name
```

### Saving Your Changes

```bash
git add .
git commit -m "Describe your changes"
```

### Pushing Your Feature Branch

```bash
git push -u origin feature/your-feature-name
```

### Creating a Pull Request

Open a Pull Request from your feature branch into `dev`.

All changes should be reviewed before merging.

### Contribution Guidelines

- Do not push directly to `main` or `dev`.
- Use separate feature branches for assigned tasks.
- Follow the existing project folder structure.
- Use Sequelize for database models and migrations.
- Use Express Validator for request validation.
- Follow the agreed API Contract v1.1.
- Do not commit `.env` files, passwords or secret keys.
- Test your changes before opening a Pull Request.
- Run `npm run format:check` before committing.
- Coordinate shared database changes with Person 1.
- Avoid changing another team member's module without discussion.

---

## Deployment

The backend is configured for deployment on Render.

Production deployment requires the appropriate environment variables and a hosted PostgreSQL database.

The deployment environment must be configured separately from local development.

---

## Project Repository

GitHub Repository:

https://github.com/okoriepeter62/flatmate-ng-backend

---

## License

This project is developed as a collaborative capstone project.
