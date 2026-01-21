import express from "express";
import { getAttendanceCalendar } from "../controllers/attendanceCalendar.controller.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// Employee monthly attendance calendar
router.get(
  "/calendar/:employeeId",
  authMiddleware,
  getAttendanceCalendar
);


export default router;
