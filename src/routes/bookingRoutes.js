import express from "express";
import {
  confirmBooking,
  createBookingIntent,
  getAllBookings,
  getMyBookings,
} from "../controllers/bookingController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";
import { handleValidation } from "../middleware/validateMiddleware.js";
import {
  bookingConfirmValidator,
  bookingIntentValidator,
} from "../validators/bookingValidators.js";

const router = express.Router();

router.post("/create-intent", protect, bookingIntentValidator, handleValidation, createBookingIntent);
router.post("/", protect, bookingConfirmValidator, handleValidation, confirmBooking);
router.get("/my-bookings", protect, getMyBookings);
router.get("/", protect, adminOnly, getAllBookings);

export default router;
