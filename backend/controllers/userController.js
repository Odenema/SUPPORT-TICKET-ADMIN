const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// @desc Register user or admin with optional upline
// @route POST /api/users
// @access Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, uplineEmail } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Please include all fields");
  }

  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400);
    throw new Error("User already exists");
  }

  // Check for upline if provided
  let uplineUser = null;
  if (uplineEmail) {
    uplineUser = await User.findOne({ email: uplineEmail });
    if (!uplineUser) {
      res.status(400);
      throw new Error("Invalid upline email");
    }
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role === "admin" ? "admin" : "user",
    upline: uplineUser ? uplineUser._id : null,
  });

  // Add referral if upline exists
  if (uplineUser) {
    uplineUser.referrals.push(user._id);
    await uplineUser.save();
  }

  if (user) {
    res.status(201).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      upline: uplineUser ? uplineUser.name : null,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error("Invalid user data");
  }
});

// @desc Login user or admin
// @route POST /api/users/login
// @access Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error("Invalid credentials");
  }
});

// @desc Get logged-in user info
// @route GET /api/users/me
// @access Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("upline", "name email")
    .populate("referrals", "name email");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    upline: user.upline || null,
    referrals: user.referrals || [],
  });
});

// @desc Follow a user
// @route POST /api/users/:id/follow
// @access Private
const followUser = asyncHandler(async (req, res) => {
  const userToFollow = await User.findById(req.params.id);
  const currentUser = await User.findById(req.user.id);

  if (!userToFollow) {
    res.status(404);
    throw new Error("User not found");
  }
  if (userToFollow._id.toString() === req.user.id) {
    res.status(400);
    throw new Error("You cannot follow yourself");
  }
  if (currentUser.following.includes(userToFollow._id)) {
    res.status(400);
    throw new Error("Already following this user");
  }

  currentUser.following.push(userToFollow._id);
  userToFollow.followers.push(currentUser._id);

  await currentUser.save();
  await userToFollow.save();

  res.status(200).json({ message: `You are now following ${userToFollow.name}` });
});

// @desc Unfollow a user
// @route POST /api/users/:id/unfollow
// @access Private
const unfollowUser = asyncHandler(async (req, res) => {
  const userToUnfollow = await User.findById(req.params.id);
  const currentUser = await User.findById(req.user.id);

  if (!userToUnfollow) {
    res.status(404);
    throw new Error("User not found");
  }
  if (userToUnfollow._id.toString() === req.user.id) {
    res.status(400);
    throw new Error("You cannot unfollow yourself");
  }
  if (!currentUser.following.includes(userToUnfollow._id)) {
    res.status(400);
    throw new Error("You are not following this user");
  }

  currentUser.following = currentUser.following.filter(
    (id) => id.toString() !== userToUnfollow._id.toString()
  );
  userToUnfollow.followers = userToUnfollow.followers.filter(
    (id) => id.toString() !== currentUser._id.toString()
  );

  await currentUser.save();
  await userToUnfollow.save();

  res.status(200).json({ message: `You unfollowed ${userToUnfollow.name}` });
});

// @desc Get all users (Admin)
// @route GET /api/users
// @access Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("-password")
    .populate("upline", "name email")
    .populate("referrals", "name email");

  res.status(200).json(users);
});

// @desc Get specific user's referrals (Admin)
// @route GET /api/users/referrals/:id
// @access Private/Admin
const getUserReferrals = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate("referrals", "name email");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({
    user: user.name,
    referrals: user.referrals,
  });
});

module.exports = {
  registerUser,
  loginUser,
  getMe,
  followUser,
  unfollowUser,
  getAllUsers,
  getUserReferrals,
};
