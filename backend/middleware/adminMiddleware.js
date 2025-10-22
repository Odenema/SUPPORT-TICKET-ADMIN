// middleware/adminMiddleware.js
const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");

// @desc Middleware to check if user is admin
// @access Private
const adminOnly = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(401);
    throw new Error("User not found");
  }

  if (!user.isAdmin) {
    res.status(403);
    throw new Error("Access denied. Admins only.");
  }

  next();
});

module.exports = { adminOnly };
