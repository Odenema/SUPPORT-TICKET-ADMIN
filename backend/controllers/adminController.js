const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const Ticket = require("../models/ticketModel");

// @desc Get all users (with upline + referrals populated)
// @route GET /api/admin/users
// @access Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select("-password")
    .populate("upline", "name email")
    .populate("referrals", "name email");

  res.status(200).json(users);
});

// @desc Get all tickets
// @route GET /api/admin/tickets
// @access Private/Admin
const getAllTickets = asyncHandler(async (req, res) => {
  const tickets = await Ticket.find().populate("user", "name email");
  res.status(200).json(tickets);
});

// @desc Update a ticket
// @route PUT /api/admin/tickets/:id
// @access Private/Admin
const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  const updated = await Ticket.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.status(200).json(updated);
});

// @desc Delete a ticket
// @route DELETE /api/admin/tickets/:id
// @access Private/Admin
const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  await ticket.deleteOne();
  res.status(200).json({ message: "Ticket deleted successfully" });
});

module.exports = {
  getAllUsers,
  getAllTickets,
  updateTicket,
  deleteTicket,
};
