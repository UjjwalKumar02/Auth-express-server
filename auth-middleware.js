const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;

  const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

  if (decodedToken) {
    req.id = decodedToken.id;
    next();
  } else {
    res.status(403).json({ message: "Invalid credentials" });
  }
};

module.exports = { authMiddleware };
