// routes/attendanceAnalytics.routes.js
import express from "express";
import {
  getTopPerformers,
  getEmployeeOfMonth,
  getAttendanceAnalytics,
  getEmployeeAttendanceHistory
} from "../controllers/attendanceAnalytics.controller.js";

import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware, adminMiddleware);

// 🏆 Top Performers & Employee of the Month
router.get("/top-performers", getTopPerformers);
router.get("/employee-of-month", getEmployeeOfMonth);

// 📊 Analytics
router.get("/analytics", getAttendanceAnalytics);

// 👤 Employee History
router.get("/employee-history/:employeeId", getEmployeeAttendanceHistory);

export default router;