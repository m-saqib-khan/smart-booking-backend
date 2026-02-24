import { body } from "express-validator";

export const bookingIntentValidator = [
  body("roomId").isMongoId().withMessage("Valid roomId is required"),
  body("checkInDate").isISO8601().withMessage("checkInDate must be valid date"),
  body("checkOutDate").isISO8601().withMessage("checkOutDate must be valid date"),
  body("guests").optional().isInt({ min: 1 }).withMessage("guests must be >=1"),
];

export const bookingConfirmValidator = [
  body("paymentIntentId").notEmpty().withMessage("paymentIntentId is required"),
];
