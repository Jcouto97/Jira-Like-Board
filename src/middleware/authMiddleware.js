const SessionManager = require('./sessionManager');

const validateToken = (req, res) => {
  // Get session token from Authorization header or x-session-token header
  const authHeader = req.headers['authorization'];
  const sessionToken = authHeader?.startsWith('Bearer ')
    ? authHeader.substring(7)
    : req.headers['x-session-token'];

  if (!sessionToken) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Authentication required. Please login first.',
      code: 'AUTH_REQUIRED'
    }, null, 2));
    return false;
  }

  // Validate session and get user ID
  const userId = SessionManager.validateSession(sessionToken);

  if (!userId) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Invalid or expired session. Please login again.',
      code: 'INVALID_SESSION'
    }, null, 2));
    return false;
  }

  // Add user ID to request headers for downstream use
  req.headers['x-user-id'] = userId.toString();

  // If we get here, authentication is valid
  return true;
};

module.exports = {
  validateToken
};
