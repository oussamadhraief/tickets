const jwt = require('jsonwebtoken');
const { readTokenSecret } = require('../config');

module.exports = function(req, res, next) {
  const token = req.header('Authorization');
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided' });
  }

  try {
    const decoded = jwt.verify(token.split(' ')[1], readTokenSecret(), { algorithms: ['HS256'] });
    req.user = decoded;
    
    req.user.role = decoded.role;
    next();
  } catch (error) {
    console.error('Token error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
};
