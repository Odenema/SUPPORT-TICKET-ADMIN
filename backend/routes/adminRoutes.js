const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const {
  getAllUsers,
  getAllTickets,
  updateTicket,
  deleteTicket,
} = require("../controllers/adminController");

router.get("/users", protect, adminOnly, getAllUsers);
router.get("/tickets", protect, adminOnly, getAllTickets);
router.put("/tickets/:id", protect, adminOnly, updateTicket);
router.delete("/tickets/:id", protect, adminOnly, deleteTicket);

module.exports = router;
