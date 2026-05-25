const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET || 'supersecret';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Token missing. Please log in." });
  }

  jwt.verify(token, secret, (err, user) => {
    if (err) {
      console.log("Token verification error:", err.message);
      return res.status(403).json({ message: "Invalid or expired token." });
    }
    req.user = user;
    next();
  });
};

module.exports = authenticateToken;