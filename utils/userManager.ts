/**
 * User Manager - Handles user identification and storage
 */

const USER_STORAGE_KEY = 'flappydragon_user';

export interface User {
  id: number;
  username: string;
  created_at?: string;
}

/**
 * Get or create user from localStorage
 */
export async function getOrCreateUser(username?: string): Promise<User> {
  // Check localStorage first
  const stored = localStorage.getItem(USER_STORAGE_KEY);
  if (stored) {
    try {
      const user = JSON.parse(stored);
      // Verify user still exists in database
      const response = await fetch(`/api/users?id=${user.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          return data.user;
        }
      }
    } catch (error) {
      console.error('Error loading user from storage:', error);
    }
  }

  // Create new user
  const finalUsername = username || `Player_${Date.now()}`;
  const response = await fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: finalUsername }),
  });

  if (!response.ok) {
    throw new Error('Failed to create user');
  }

  const data = await response.json();
  const user = data.user;

  // Store in localStorage
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));

  return user;
}

/**
 * Get current user from localStorage
 */
export function getCurrentUser(): User | null {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error getting current user:', error);
  }
  return null;
}

/**
 * Update user in localStorage
 */
export function updateUserInStorage(user: User): void {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

/**
 * Clear user from localStorage
 */
export function clearUser(): void {
  localStorage.removeItem(USER_STORAGE_KEY);
}

