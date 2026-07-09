const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getRedis } = require('../config/redis');

exports.protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }
    if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // check blacklist in redis
    try {
      const redis = getRedis();
      const blacklisted = await redis.get(`bl:${token.slice(-16)}`);
      if (blacklisted) return res.status(401).json({ success: false, message: 'Token revoked' });
    } catch(e){}

    const user = await User.findById(decoded.id).select('+twoFactorEnabled');
    if (!user || !user.isActive || user.isBanned) {
      return res.status(401).json({ success: false, message: 'User inactive' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }
  next();
};

exports.optionalAuth = async (req, res, next) => {
  try {
    let token = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : req.cookies?.accessToken;
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    }
  } catch(e){}
  next();
};
