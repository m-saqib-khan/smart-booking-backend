import asyncHandler from "express-async-handler";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";

const buildRoomQuery = (query) => {
  const filter = {};

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  if (query.availability === "true") {
    filter.availability = true;
  }

  if (query.minPrice || query.maxPrice) {
    filter.pricePerNight = {};
    if (query.minPrice) filter.pricePerNight.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.pricePerNight.$lte = Number(query.maxPrice);
  }

  if (query.guests) {
    filter.maxGuests = { $gte: Number(query.guests) };
  }

  return filter;
};

export const getRooms = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 9;
  const skip = (page - 1) * limit;

  const filter = buildRoomQuery(req.query);

  const [rooms, total] = await Promise.all([
    Room.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Room.countDocuments(filter),
  ]);

  res.json({
    success: true,
    rooms,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getRoomById = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id).populate("reviews.user", "name");
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  res.json({ success: true, room });
});

export const createRoom = asyncHandler(async (req, res) => {
  const room = await Room.create(req.body);
  res.status(201).json({ success: true, room });
});

export const updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  Object.assign(room, req.body);
  await room.save();

  res.json({ success: true, room });
});

export const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  await room.deleteOne();
  res.json({ success: true, message: "Room removed" });
});

export const addReview = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  const hasBooking = await Booking.exists({
    room: room._id,
    user: req.user._id,
    paymentStatus: "paid",
    bookingStatus: { $in: ["confirmed", "completed"] },
  });

  if (!hasBooking) {
    res.status(403);
    throw new Error("Only guests with completed payments can review this room");
  }

  const existingReview = room.reviews.find(
    (review) => review.user.toString() === req.user._id.toString()
  );

  if (existingReview) {
    existingReview.rating = Number(req.body.rating);
    existingReview.comment = req.body.comment || "";
  } else {
    room.reviews.push({
      user: req.user._id,
      rating: Number(req.body.rating),
      comment: req.body.comment || "",
    });
  }

  room.reviewCount = room.reviews.length;
  room.averageRating =
    room.reviews.reduce((acc, item) => acc + item.rating, 0) / room.reviews.length;

  await room.save();

  res.status(201).json({ success: true, message: "Review submitted", room });
});
