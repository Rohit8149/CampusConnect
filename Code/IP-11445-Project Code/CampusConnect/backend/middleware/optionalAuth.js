const jwt = require('jsonwebtoken');
const jwtSecret = process.env.JWT_SECRET || 'change_this_secret';

module.exports = function (req, res, next) {
  const auth = req.header('authorization');
  if (!auth) {
    req.user = null;
    return next();
  }
  const token = auth.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = { id: decoded.id };
    next();
  } catch (err) {
    req.user = null;
    next();
  }
};
