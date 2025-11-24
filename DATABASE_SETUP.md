# Database Setup Guide

## Neon PostgreSQL Database

The app uses Neon PostgreSQL for multi-user score tracking.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   pnpm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root directory with your database connection string.
   You can use `.env.example` as a template:
   ```bash
   cp .env.example .env.local
   ```
   
   Then edit `.env.local` and add your actual Neon PostgreSQL connection string:
   ```
   DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
   ```
   
   **Important**: Never commit `.env.local` to version control. It's already in `.gitignore`.

3. **Database Tables**
   The database tables are automatically created on first use! No manual setup needed.
   
   When you first use any API endpoint (like saving a score), the tables will be automatically created:
   - `users` - Stores user information
   - `scores` - Stores game scores with difficulty levels
   
   If you want to manually initialize, you can visit:
   ```
   http://localhost:3000/api/init-db
   ```

## Database Schema

### Users Table
- `id` (SERIAL PRIMARY KEY)
- `username` (VARCHAR(100) UNIQUE)
- `created_at` (TIMESTAMP)

### Scores Table
- `id` (SERIAL PRIMARY KEY)
- `user_id` (INTEGER, REFERENCES users(id))
- `score` (INTEGER)
- `difficulty` (VARCHAR(20)) - 'easy', 'medium', or 'hard'
- `created_at` (TIMESTAMP)

## API Endpoints

### Users
- `POST /api/users` - Create or get user
- `GET /api/users?id={userId}` - Get user by ID
- `GET /api/users?username={username}` - Get user by username

### Scores
- `POST /api/scores` - Save a score
- `GET /api/scores?userId={id}&difficulty={difficulty}&limit={limit}` - Get user scores
- `GET /api/scores?difficulty={difficulty}&limit={limit}` - Get leaderboard

### Statistics
- `GET /api/stats?userId={id}&difficulty={difficulty}` - Get statistics
  - Returns average scores, max/min scores, total games
  - Can filter by user and/or difficulty

## Features

- **Multi-user support**: Each player gets a unique user ID
- **Score tracking**: All scores saved to database
- **Average scores**: Calculated per difficulty level
- **Leaderboards**: View top scores by difficulty
- **Statistics**: Track average, max, min scores

## Usage

1. On first visit, a user is automatically created
2. User ID is stored in localStorage
3. All scores are automatically saved
4. Average scores are displayed on the score screen
5. Statistics are available via API

