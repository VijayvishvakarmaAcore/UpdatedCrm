// import express from "express";
// import {
//   createAnnouncement,
//   getAllAnnouncements,
//   updateAnnouncement,
//   deleteAnnouncement,
//   getActiveAnnouncements,
// } from "../controllers/announcement.controller.js";
// import { protect } from "../middlewares/authMiddleware.js";

// const router = express.Router();

// // Create a new announcement (protected)
// router.post("/", protect, createAnnouncement);

// // Get all announcements (protected)
// router.get("/", protect, getAllAnnouncements);

// // Update an announcement by ID (protected)
// router.put("/:id", protect, updateAnnouncement);

// // Delete an announcement by ID (protected)
// router.delete("/:id", protect, deleteAnnouncement);

// // Get active announcements (not expired) - public or protected as needed
// router.get("/active", getActiveAnnouncements);

// export default router;



import express from "express";
import {
  createAnnouncement,
  getAllAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
  getActiveAnnouncements,
  // Remove getAnnouncementById if you don't need it
} from "../controllers/announcement.controller.js";
import { protect } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/multer.middleware.js";

const router = express.Router();

// Configure multer for file uploads
const uploadFields = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'attachments', maxCount: 5 }
]);

// Create a new announcement with image upload (protected)
router.post("/", protect, uploadFields, createAnnouncement);

// Get all announcements (protected)
router.get("/", protect, getAllAnnouncements);

// Update an announcement by ID with optional image upload (protected)
router.put("/:id", protect, upload.single('image'), updateAnnouncement);

// Delete an announcement by ID (protected)
router.delete("/:id", protect, deleteAnnouncement);

// Get active announcements (not expired) - public or protected as needed
router.get("/active", getActiveAnnouncements);

export default router;