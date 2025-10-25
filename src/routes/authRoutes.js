const AuthController = require('../controllers/authController');

const parseRequestBody = (req) => {
  return new Promise((resolve, reject) => {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        req.body = body ? JSON.parse(body) : {};
        resolve();
      } catch (error) {
        req.body = {};
        resolve();
      }
    });
    
    req.on('error', reject);
  });
};

const handleAuthRoutes = async (req, res, method, path, parsedUrl) => {
  // POST /auth/login - User login
  if (method === 'post' && path === '/auth/login') {
    await parseRequestBody(req);
    await AuthController.login(req, res);
    return true;
  }

  // POST /auth/logout - User logout
  if (method === 'post' && path === '/auth/logout') {
    await AuthController.logout(req, res);
    return true;
  }

  // GET /auth/me - Get current user info
  if (method === 'get' && path === '/auth/me') {
    await AuthController.getCurrentUser(req, res);
    return true;
  }

  return false;
};

module.exports = {
  handleAuthRoutes
};
