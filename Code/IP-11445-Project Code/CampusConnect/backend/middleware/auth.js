const jwt = require('jsonwebtoken')
const jwtSecret = process.env.JWT_SECRET || 'change_this_secret'

module.exports = function (req, res, next) {
  const auth = req.header('authorization')
  if (!auth) return res.status(401).json({ message: 'No token' })
  const token = auth.replace('Bearer ', '')
  try {
    const decoded = jwt.verify(token, jwtSecret)
    req.user = { id: decoded.id }
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' })
  }
}
