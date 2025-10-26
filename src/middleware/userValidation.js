const validateCreateUser = (req, res) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name) {
    errors.push('Name is required');
  } else if (typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  if (!email) {
    errors.push('Email is required');
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('Invalid email format');
    }
  }

  if (!password) {
    errors.push('Password is required');
  } else if (typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (role && !['technician', 'manager'].includes(role)) {
    errors.push('Role must be either technician or manager');
  }

  if (errors.length > 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Validation failed',
      details: errors
    }));
    return false;
  }

  return true;
};

const validateUpdateUser = (req, res) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name && !email && !password && !role) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'At least one field (name, email, password, role) must be provided'
    }));
    return false;
  }

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.push('Name must be at least 2 characters long');
    }
  }

  if (email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('Invalid email format');
    }
  }

  if (password !== undefined) {
    if (typeof password !== 'string' || password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }
  }

  if (role !== undefined && !['technician', 'manager'].includes(role)) {
    errors.push('Role must be either technician or manager');
  }

  if (errors.length > 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Validation failed',
      details: errors
    }));
    return false;
  }

  return true;
};

const validateUserId = (req, res) => {
  const { id } = req.params;

  if (!id) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'User ID is required'
    }));
    return false;
  }

  if (isNaN(id) || parseInt(id) <= 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'User ID must be a positive number'
    }));
    return false;
  }

  return true;
};

const validateUserQueryParams = (req, res) => {
  const { role } = req.query;

  if (role && !['technician', 'manager'].includes(role)) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      error: 'Role filter must be either technician or manager'
    }));
    return false;
  }

  return true;
};

const validateAndFilterUpdateFields = (updateData) => {
  const allowedFields = ['name', 'email', 'password', 'role'];
  const filteredData = {};

  Object.keys(updateData).forEach(key => {
    if (allowedFields.includes(key) && updateData[key] !== undefined) {
      if (key === 'name') {
        filteredData[key] = updateData[key] ? updateData[key].trim() : updateData[key];
      } else if (key === 'email') {
        filteredData[key] = updateData[key] ? updateData[key].toLowerCase().trim() : updateData[key];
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

const validateAndFilterCreateFields = (userData) => {
  return {
    name: userData.name.trim(),
    email: userData.email.toLowerCase().trim(),
    password: userData.password,
    role: userData.role || 'technician'
  };
};

module.exports = {
  validateCreateUser,
  validateUpdateUser,
  validateUserId,
  validateUserQueryParams,
  validateAndFilterUpdateFields,
  validateAndFilterCreateFields
};
