import express from "express";
import {
  addReview,
  createRoom,
  deleteRoom,
  getRoomById,
  getRooms,
  updateRoom,
} from "../controllers/roomController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";
import { handleValidation } from "../middleware/validateMiddleware.js";
import {
  reviewValidator,
  roomCreateValidator,
  roomQueryValidator,
  roomUpdateValidator,
} from "../validators/roomValidators.js";

const router = express.Router();

router.get("/", roomQueryValidator, handleValidation, getRooms);
router.get("/:id", getRoomById);
router.post("/", protect, adminOnly, roomCreateValidator, handleValidation, createRoom);
router.put("/:id", protect, adminOnly, roomUpdateValidator, handleValidation, updateRoom);
router.delete("/:id", protect, adminOnly, deleteRoom);
router.post("/:id/reviews", protect, reviewValidator, handleValidation, addReview);

export default router;
