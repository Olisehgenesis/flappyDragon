import { Pool } from 'pg';

// Create a connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// Track if database has been initialized
let dbInitialized = false;
let initPromise: Promise<void> | null = null;

// Initialize database tables
async function initDatabase() {
  try {
    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create scores table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS scores (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        score INTEGER NOT NULL,
        difficulty VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create index for faster queries
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_scores_user_id ON scores(user_id)
    `);
    
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_scores_difficulty ON scores(difficulty)
    `);

    dbInitialized = true;
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Auto-initialize database on first use (thread-safe)
export async function ensureDatabaseInitialized() {
  if (dbInitialized) {
    return;
  }

  if (!initPromise) {
    initPromise = initDatabase();
  }

  await initPromise;
}

// Export initDatabase for manual initialization if needed
export { initDatabase };

export default pool;

