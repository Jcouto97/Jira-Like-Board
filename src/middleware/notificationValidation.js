const validateCreateNotification = (req, res) => {
  const { title, description, userId, targetUrl } = req.body;
  const errors = [];

  // Validate title
  if (!title) {
    errors.push('Title is required');
  } else if (typeof title !== 'string' || title.trim().length < 3) {
    errors.push('Title must be at least 3 characters long');
  } else if (title.trim().length > 255) {
    errors.push('Title must be less than 255 characters');
  }

  // Validate description (optional)
  if (description && typeof description !== 'string') {
    errors.push('Description must be a string');
  } else if (description && description.length > 1000) {
    errors.push('Description must be less than 1000 characters');
  }

  // Validate userId
  if (!userId) {
    errors.push('User ID is required');
  } else if (isNaN(userId) || parseInt(userId) <= 0) {
    errors.push('User ID must be a valid positive number');
  }

  // Validate targetUrl (optional)
  if (targetUrl && typeof targetUrl !== 'string') {
    errors.push('Target URL must be a string');
  } else if (targetUrl && targetUrl.length > 500) {
    errors.push('Target URL must be less than 500 characters');
  }

  if (errors.length > 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Validation failed',
      details: errors
    }, null, 2));
    return false;
  }

  return true;
};

const validateUpdateNotification = (req, res) => {
  const { title, description, status } = req.body;
  const errors = [];

  // Check if at least one field is provided
  if (!title && !description && !status) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'At least one field (title, description, status) must be provided'
    }));
    return false;
  }

  // Validate title (optional for update)
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 3) {
      errors.push('Title must be at least 3 characters long');
    } else if (title.trim().length > 255) {
      errors.push('Title must be less than 255 characters');
    }
  }

  // Validate description (optional)
  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be a string');
    } else if (description.length > 1000) {
      errors.push('Description must be less than 1000 characters');
    }
  }

  // Validate status (optional)
  if (status !== undefined) {
    if (!['new', 'read'].includes(status)) {
      errors.push('Status must be either new or read');
    }
  }

  if (errors.length > 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Validation failed',
      details: errors
    }, null, 2));
    return false;
  }

  return true;
};

const validateNotificationId = (req, res) => {
  const { id } = req.params;
  
  if (!id || isNaN(id) || parseInt(id) <= 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Valid notification ID is required'
    }, null, 2));
    return false;
  }

  return true;
};

const validateNotificationQueryParams = (req, res) => {
  const { userId, status } = req.query;
  const errors = [];

  // Validate userId filter
  if (userId && (isNaN(userId) || parseInt(userId) <= 0)) {
    errors.push('User ID filter must be a valid positive number');
  }

  // Validate status filter
  if (status && !['new', 'read'].includes(status)) {
    errors.push('Status filter must be either new or read');
  }

  if (errors.length > 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Validation failed',
      details: errors
    }, null, 2));
    return false;
  }

  return true;
};

const validateAndFilterUpdateFields = (updateData) => {
  const allowedFields = ['title', 'description', 'status'];
  const filteredData = {};

  Object.keys(updateData).forEach(key => {
    if (allowedFields.includes(key) && updateData[key] !== undefined) {
      if (key === 'title' || key === 'description') {
        filteredData[key] = updateData[key] ? updateData[key].trim() : updateData[key];
      } else {
        filteredData[key] = updateData[key];
      }
    }
  });

  if (Object.keys(filteredData).length === 0) {
    throw new Error('No valid fields to update');
  }

  return filteredData;
};

module.exports = {
  validateCreateNotification,
  validateUpdateNotification,
  validateNotificationId,
  validateNotificationQueryParams,
  validateAndFilterUpdateFields
};
