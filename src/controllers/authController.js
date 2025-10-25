const UserService = require('../services/userService');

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

      // In a real app, you'd create a JWT token or session here
      // For this simplified approach, we'll just return the user ID
      // The client should store this and send it in x-user-id header
      res.writeHead(200, { 
        'Content-Type': 'application/json',
        'x-user-id': user.id.toString() // Set the header for immediate use
      });
      res.end(JSON.stringify({
        success: true,
        message: 'Login successful',
        data: {
          userId: user.id,
          user: user.toJSON()
        },
        instructions: 'Include the userId in x-user-id header for subsequent requests'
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
      // In this simplified approach, logout just returns success
      // The client should remove the x-user-id header
      res.writeHead(200, { 
        'Content-Type': 'application/json',
        'x-user-id': '' // Clear the header
      });
      res.end(JSON.stringify({
        success: true,
        message: 'Logout successful',
        instructions: 'Remove the x-user-id header from subsequent requests'
      }, null, 2));

    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }

  static async getCurrentUser(req, res) {
    try {
      const userId = req.headers['x-user-id'];
      
      if (!userId) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: false,
          error: 'Not authenticated'
        }, null, 2));
        return;
      }

      const user = await UserService.getUserById(userId);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: true,
        data: user.toJSON()
      }, null, 2));

    } catch (error) {
      const statusCode = error.message.includes('not found') ? 404 : 500;
      res.writeHead(statusCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        success: false,
        error: error.message
      }, null, 2));
    }
  }
}

module.exports = AuthController;
