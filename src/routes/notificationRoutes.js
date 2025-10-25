const url = require('url');
const NotificationController = require('../controllers/notificationController');
const {
  validateCreateNotification,
  validateUpdateNotification,
  validateNotificationId,
  validateNotificationQueryParams
} = require('../middleware/notificationValidation');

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

const handleNotificationRoutes = async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method.toLowerCase();

  // GET /notifications - Get all notifications (with optional filters)
  if (method === 'get' && path === '/notifications') {
    req.query = parsedUrl.query || {};
    if (!validateNotificationQueryParams(req, res)) return true;
    await NotificationController.getAllNotifications(req, res);
    return true;
  }

  // GET /notifications/:id - Get notification by ID
  if (method === 'get' && path.match(/^\/notifications\/\d+$/)) {
    const id = path.split('/')[2];
    req.params = { id };
    if (!validateNotificationId(req, res)) return true;
    await NotificationController.getNotificationById(req, res);
    return true;
  }

  // POST /notifications - Create new notification
  if (method === 'post' && path === '/notifications') {
    await parseRequestBody(req);
    if (!validateCreateNotification(req, res)) return true;
    await NotificationController.createNotification(req, res);
    return true;
  }

  // PATCH /notifications/:id - Update notification
  if (method === 'patch' && path.match(/^\/notifications\/\d+$/)) {
    const id = path.split('/')[2];
    req.params = { id };
    if (!validateNotificationId(req, res)) return true;
    await parseRequestBody(req);
    if (!validateUpdateNotification(req, res)) return true;
    await NotificationController.updateNotification(req, res);
    return true;
  }

  // DELETE /notifications/:id - Delete notification
  if (method === 'delete' && path.match(/^\/notifications\/\d+$/)) {
    const id = path.split('/')[2];
    req.params = { id };
    if (!validateNotificationId(req, res)) return true;
    await NotificationController.deleteNotification(req, res);
    return true;
  }

  // PATCH /notifications/:id/read - Mark notification as read
  if (method === 'patch' && path.match(/^\/notifications\/\d+\/read$/)) {
    const id = path.split('/')[2];
    req.params = { id };
    if (!validateNotificationId(req, res)) return true;
    await NotificationController.markAsRead(req, res);
    return true;
  }

  // Handle unsupported methods for notification routes
  if (path.startsWith('/notifications')) {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Method not allowed'
    }, null, 2));
    return true;
  }

  return false;
};

module.exports = { handleNotificationRoutes };
