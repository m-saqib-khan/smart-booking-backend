import express from "express";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/image", protect, adminOnly, upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Image file is required" });
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return res.status(500).json({ success: false, message: "Cloudinary is not configured" });
  }

  const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
  const uploadResult = await cloudinary.uploader.upload(dataUri, {
    folder: "smart-booking/rooms",
  });

  res.status(201).json({
    success: true,
    url: uploadResult.secure_url,
  });
});

export default router;
