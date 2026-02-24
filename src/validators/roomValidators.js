import { body, query } from "express-validator";

export const roomCreateValidator = [
  body("title").trim().isLength({ min: 3 }).withMessage("Title is required"),
  body("description").trim().isLength({ min: 20 }).withMessage("Description is too short"),
  body("pricePerNight").isFloat({ gt: 0 }).withMessage("pricePerNight must be > 0"),
  body("maxGuests").isInt({ gt: 0 }).withMessage("maxGuests must be > 0"),
  body("amenities").optional().isArray().withMessage("amenities must be array"),
  body("images").optional().isArray().withMessage("images must be array"),
  body("availability").optional().isBoolean().withMessage("availability must be boolean"),
];

export const roomUpdateValidator = [
  body("title").optional().trim().isLength({ min: 3 }),
  body("description").optional().trim().isLength({ min: 20 }),
  body("pricePerNight").optional().isFloat({ gt: 0 }),
  body("maxGuests").optional().isInt({ gt: 0 }),
  body("amenities").optional().isArray(),
  body("images").optional().isArray(),
  body("availability").optional().isBoolean(),
];

export const roomQueryValidator = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 50 }),
  query("minPrice").optional().isFloat({ min: 0 }),
  query("maxPrice").optional().isFloat({ min: 0 }),
  query("guests").optional().isInt({ min: 1 }),
];

export const reviewValidator = [
  body("rating").isInt({ min: 1, max: 5 }).withMessage("rating must be 1-5"),
  body("comment").optional().trim().isLength({ max: 500 }),
];
