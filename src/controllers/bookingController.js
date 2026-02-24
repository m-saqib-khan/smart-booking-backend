import asyncHandler from "express-async-handler";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import stripe from "../config/stripe.js";
import { env } from "../config/env.js";
import { calculateNights, isDateRangeValid } from "../utils/booking.js";
import { sendEmail } from "../utils/sendEmail.js";

const checkAvailability = async (roomId, checkInDate, checkOutDate) => {
  const conflict = await Booking.findOne({
    room: roomId,
    bookingStatus: { $in: ["pending", "confirmed", "completed"] },
    $or: [
      {
        checkInDate: { $lt: new Date(checkOutDate) },
        checkOutDate: { $gt: new Date(checkInDate) },
      },
    ],
  });

  return !conflict;
};

export const createBookingIntent = asyncHandler(async (req, res) => {
  const { roomId, checkInDate, checkOutDate } = req.body;

  if (!stripe) {
    res.status(500);
    throw new Error("Stripe is not configured");
  }

  if (!isDateRangeValid(checkInDate, checkOutDate)) {
    res.status(400);
    throw new Error("Invalid date range");
  }

  const room = await Room.findById(roomId);
  if (!room || !room.availability) {
    res.status(404);
    throw new Error("Room unavailable");
  }

  const available = await checkAvailability(roomId, checkInDate, checkOutDate);
  if (!available) {
    res.status(409);
    throw new Error("Room is not available for selected dates");
  }

  const nights = calculateNights(checkInDate, checkOutDate);
  const totalPrice = nights * room.pricePerNight;

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(totalPrice * 100),
    currency: env.currency,
    metadata: {
      roomId: room._id.toString(),
      userId: req.user._id.toString(),
      checkInDate,
      checkOutDate,
      nights: nights.toString(),
    },
    automatic_payment_methods: {
      enabled: true,
    },
  });

  res.status(201).json({
    success: true,
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    summary: {
      roomId: room._id,
      roomTitle: room.title,
      checkInDate,
      checkOutDate,
      nights,
      pricePerNight: room.pricePerNight,
      totalPrice,
    },
  });
});

export const confirmBooking = asyncHandler(async (req, res) => {
  const { paymentIntentId } = req.body;

  if (!stripe) {
    res.status(500);
    throw new Error("Stripe is not configured");
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (!paymentIntent) {
    res.status(404);
    throw new Error("Payment intent not found");
  }

  if (paymentIntent.status !== "succeeded") {
    res.status(400);
    throw new Error("Payment not completed");
  }

  const { roomId, userId, checkInDate, checkOutDate } = paymentIntent.metadata;

  if (userId !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Payment does not belong to this user");
  }

  const existing = await Booking.findOne({ paymentIntentId });
  if (existing) {
    return res.json({ success: true, booking: existing, message: "Booking already confirmed" });
  }

  const room = await Room.findById(roomId);
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  const available = await checkAvailability(roomId, checkInDate, checkOutDate);
  if (!available) {
    res.status(409);
    throw new Error("Room no longer available for selected dates");
  }

  const nights = calculateNights(checkInDate, checkOutDate);
  const totalPrice = nights * room.pricePerNight;

  const booking = await Booking.create({
    user: req.user._id,
    room: roomId,
    checkInDate,
    checkOutDate,
    totalPrice,
    paymentStatus: "paid",
    bookingStatus: "confirmed",
    paymentIntentId,
  });

  await sendEmail({
    to: req.user.email,
    subject: "Booking Confirmed",
    html: `<p>Your booking for ${room.title} is confirmed from ${new Date(
      checkInDate
    ).toDateString()} to ${new Date(checkOutDate).toDateString()}.</p>`,
  });

  const populatedBooking = await Booking.findById(booking._id).populate("room").populate("user", "name email");

  res.status(201).json({
    success: true,
    booking: populatedBooking,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("room")
    .sort({ createdAt: -1 });

  res.json({ success: true, bookings });
});

export const getAllBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate("room")
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.json({ success: true, bookings });
});
