const UserService = require('../services/userService');
const SessionManager = require('../middleware/sessionManager');

class AuthController {
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Email and password are required'
        }, null, 2));
        return;
      }

      // Authenticate user
      const user = await UserService.authenticateUser(email, password);

      // Create a session for the user
      const sessionToken = SessionManager.createSession(user.id);

      res.writeHead(200, {
        'Content-Type': 'application/json'
      });
      res.end(JSON.stringify({
        success: true,
        message: 'Login successful',
        data: {
          sessionToken: sessionToken,
          user: user.toJSON()
        },
        instructions: 'Include the sessionToken in Authorization header as "Bearer <token>" or x-session-token header for subsequent requests'
      }, null, 2));

    } catch (error) {
      const statusCode = error.message.includes('Invalid email or password') ? 401 : 400;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }

  static async logout(req, res) {
    try {
      // Get session token from headers
      const authHeader = req.headers['authorization'];
      const sessionToken = authHeader?.startsWith('Bearer ')
        ? authHeader.substring(7)
        : req.headers['x-session-token'];

      if (sessionToken) {
        // Destroy the session and clear user ID from headers
        SessionManager.destroySession(sessionToken, req);
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        message: 'Logout successful'
      }, null, 2));

    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }
}

module.exports = AuthController;
