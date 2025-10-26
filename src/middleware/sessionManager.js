const crypto = require('crypto');

// In-memory session store
const activeSessions = new Map();

class SessionManager {
  static generateSessionToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Create a new session for a user
  static createSession(userId) {
    const sessionToken = this.generateSessionToken();
    const sessionData = {
      userId: userId,
      createdAt: new Date(),
      lastAccessed: new Date()
    };
    
    activeSessions.set(sessionToken, sessionData);
    console.log(`Session created for user ${userId}: ${sessionToken}`);
    return sessionToken;
  }

  // Validate a session token and return user ID
  static validateSession(sessionToken) {
    if (!sessionToken) {
      return null;
    }

    const sessionData = activeSessions.get(sessionToken);
    if (!sessionData) {
      return null;
    }

    // Update last accessed time
    sessionData.lastAccessed = new Date();
    activeSessions.set(sessionToken, sessionData);

    return sessionData.userId;
  }

  // Remove a session (logout)
  static destroySession(sessionToken, req = null) {
    if (sessionToken && activeSessions.has(sessionToken)) {
      const sessionData = activeSessions.get(sessionToken);
      console.log(`Session destroyed for user ${sessionData.userId}: ${sessionToken.substring(0, 8)}...`);

      // Remove user ID from request headers if request object is provided
      if (req && req.headers) {
        delete req.headers['x-user-id'];
      }

      activeSessions.delete(sessionToken);
      return true;
    }
    return false;
  }

  // Get all active sessions (for debugging)
  static getActiveSessions() {
    return Array.from(activeSessions.entries()).map(([token, data]) => ({
      token: token.substring(0, 8) + '...',
      userId: data.userId,
      createdAt: data.createdAt,
      lastAccessed: data.lastAccessed
    }));
  }

  // Clean up expired sessions
  static cleanupExpiredSessions(maxAgeHours = 24) {
    const now = new Date();
    const maxAge = maxAgeHours * 60 * 60 * 1000;

    for (const [token, sessionData] of activeSessions.entries()) {
      const age = now - sessionData.lastAccessed;
      if (age > maxAge) {
        console.log(`Cleaning up expired session for user ${sessionData.userId}`);
        activeSessions.delete(token);
      }
    }
  }
}

module.exports = SessionManager;
