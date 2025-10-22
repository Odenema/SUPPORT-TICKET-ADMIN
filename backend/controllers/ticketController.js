const asyncHandler = require('express-async-handler');
const cloudinary = require('cloudinary').v2;
const User = require('../models/userModel');
const Ticket = require('../models/ticketModel');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

// @desc Get all user tickets
// @route GET /api/tickets
// @access Private
const getTickets = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(401);
    throw new Error('User not found');
  }

  const tickets = await Ticket.find({ user: req.user.id });
  res.status(200).json(tickets);
});

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
const getTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id).populate('likes', 'name email');

  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  if (ticket.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error('Not authorized');
  }

  res.status(200).json(ticket);
});


// @desc Create ticket (with image upload)
// @route POST /api/tickets
// @access Private
const createTicket = asyncHandler(async (req, res) => {
  const { product, description } = req.body;

  if (!product || !description) {
    res.status(400);
    throw new Error('Please add a product and description');
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(401);
    throw new Error('User not found');
  }

  let imageUrl = null;

  if (req.file) {
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'ticket_images' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });
    imageUrl = uploadResult.secure_url;
  }

  const ticket = await Ticket.create({
    product,
    description,
    user: req.user.id,
    status: 'new',
    image: imageUrl,
  });

  res.status(201).json(ticket);
});

// @desc Update ticket (replace image if new one uploaded)
// @route PUT /api/tickets/:id
// @access Private
const updateTicket = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(401);
    throw new Error('User not found');
  }

  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  if (ticket.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error('Not authorized');
  }

  let imageUrl = ticket.image;
  if (req.file) {
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'ticket_images' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });
    imageUrl = uploadResult.secure_url;
  }

  const updatedTicket = await Ticket.findByIdAndUpdate(
    req.params.id,
    { ...req.body, image: imageUrl },
    { new: true }
  );

  res.status(200).json(updatedTicket);
});

// @desc Delete ticket
// @route DELETE /api/tickets/:id
// @access Private
const deleteTicket = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(401);
    throw new Error('User not found');
  }

  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    res.status(404);
    throw new Error('Ticket not found');
  }

  if (ticket.user.toString() !== req.user.id) {
    res.status(401);
    throw new Error('Not authorized');
  }

  await ticket.deleteOne();

  res.status(200).json({ success: true });
});


// @desc Like a ticket
// @route POST /api/tickets/:id/like
// @access Private
const likeTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  // Check if already liked
  if (ticket.likes.includes(req.user._id)) {
    res.status(400);
    throw new Error("You already liked this ticket");
  }

  ticket.likes.push(req.user._id);
  await ticket.save();

  res.status(200).json({
    message: "Ticket liked successfully",
    likesCount: ticket.likes.length,
  });
});

// @desc Unlike a ticket
// @route POST /api/tickets/:id/unlike
// @access Private
const unlikeTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    res.status(404);
    throw new Error("Ticket not found");
  }

  // Check if not liked yet
  if (!ticket.likes.includes(req.user._id)) {
    res.status(400);
    throw new Error("You haven't liked this ticket yet");
  }

  ticket.likes = ticket.likes.filter(
    (id) => id.toString() !== req.user._id.toString()
  );
  await ticket.save();

  res.status(200).json({
    message: "Ticket unliked successfully",
    likesCount: ticket.likes.length,
  });
});



module.exports = {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  likeTicket,     
  unlikeTicket,   
};
