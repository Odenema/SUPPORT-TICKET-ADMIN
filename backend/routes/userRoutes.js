const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  followUser,
  unfollowUser,
  getAllUsers,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.get("/", protect, getAllUsers);
router.post("/:id/follow", protect, followUser);
router.post("/:id/unfollow", protect, unfollowUser);

module.exports = router;
