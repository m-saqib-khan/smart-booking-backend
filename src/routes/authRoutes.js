import express from "express";
import { getMe, loginUser, registerUser } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { handleValidation } from "../middleware/validateMiddleware.js";
import { loginValidator, registerValidator } from "../validators/authValidators.js";

const router = express.Router();

router.post("/register", registerValidator, handleValidation, registerUser);
router.post("/login", loginValidator, handleValidation, loginUser);
router.get("/me", protect, getMe);

export default router;
