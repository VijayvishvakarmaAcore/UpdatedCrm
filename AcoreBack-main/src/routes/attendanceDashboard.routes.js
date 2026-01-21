// // routes/attendanceDashboard.routes.js
// import express from "express";
// import {
//   getDailyAttendance,
//   getWeeklyAttendanceTrend,
//   getMonthlyAttendanceReport,
//   markAttendance
// } from "../controllers/attendanceDashboard.controller.js";
// import authMiddleware from "../middlewares/authMiddleware.js";
// import adminMiddleware from "../middlewares/adminMiddleware.js";

// const router = express.Router();

// // Daily attendance data (Admin only)
// router.get("/daily", authMiddleware, adminMiddleware, getDailyAttendance);

// // Weekly trend data
// router.get("/weekly-trend", authMiddleware, adminMiddleware, getWeeklyAttendanceTrend);

// // Monthly report
// router.get("/monthly-report", authMiddleware, adminMiddleware, getMonthlyAttendanceReport);

// // Mark attendance manually (Admin)
// router.post("/mark", authMiddleware, adminMiddleware, markAttendance);

// export default router;




import express from "express";
import { getDailyAttendance } from "../controllers/attendanceDashboard.controller.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

const router = express.Router();

/**
 * ==========================
 * ADMIN DASHBOARD ROUTES
 * ==========================
 */

// 📊 Daily Attendance (Today + Past date)
router.get(
  "/daily",
  authMiddleware,
  adminMiddleware,
  getDailyAttendance
);

router.get("/attendance-dashboard/daily", getDailyAttendance);

router.get("/attendance-dashboard/weekly-trend",getDailyAttendance)
router.get("/attendance-dashboard/monthly-report",getDailyAttendance)
export default router;
