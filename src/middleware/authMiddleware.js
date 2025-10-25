const validateToken = (req, res) => {
  const userId = req.headers['x-user-id'];

  if (!userId) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Authentication required. Please login first.',
      code: 'AUTH_REQUIRED'
    }, null, 2));
    return false;
  }

  if (isNaN(userId)) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Invalid user ID format',
      code: 'INVALID_USER_ID'
    }, null, 2));
    return false;
  }

  // If we get here, authentication is valid
  return true;
};

module.exports = {
  validateToken
};
