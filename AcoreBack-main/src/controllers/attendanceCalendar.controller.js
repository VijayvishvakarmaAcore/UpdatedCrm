// // controllers/attendanceCalendar.controller.js
// import Attendance from "../models/attendance.model.js";
// import User from "../models/user.model.js";
// import Leave from "../models/leave.model.js";

// export const getAttendanceCalendar = async (req, res) => {
//   try {
//     const { employeeId } = req.params;
//     const { month, year } = req.query;

//     if (!employeeId || !month || !year) {
//       return res.status(400).json({
//         success: false,
//         message: "employeeId, month and year are required",
//       });
//     }

//     const monthStr = String(month).padStart(2, "0");

//     // Month date range
//     const startDate = `${year}-${monthStr}-01`;
//     const endDate = `${year}-${monthStr}-31`;

//     // Employee basic info
//     const employee = await User.findById(employeeId).select(
//       "name employeeId designation department"
//     );

//     if (!employee) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     // Attendance records
//     const attendanceRecords = await Attendance.find({
//       employeeId,
//       date: { $gte: startDate, $lte: endDate },
//     }).select("date status isLate isHalfDay");

//     // Leaves
//     const leaves = await Leave.find({
//       employeeId,
//       status: "approved",
//     }).select("fromDate toDate");

//     // Normalize attendance
//     const calendar = {};

//     attendanceRecords.forEach((att) => {
//       calendar[att.date] = att.status;
//     });

//     return res.json({
//       success: true,
//       data: {
//         employee,
//         calendar,
//         leaves,
//       },
//     });
//   } catch (err) {
//     console.error("❌ getAttendanceCalendar error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch attendance calendar",
//     });
//   }
// };




// // controllers/attendanceCalendar.controller.js
// import Attendance from "../models/attendance.model.js";
// import WorkSession from "../models/WorkSession.model.js";
// import User from "../models/user.model.js";
// import Leave from "../models/leave.model.js";

// /* =========================
//    HELPERS
// ========================= */

// // YYYY-MM-DD string
// const formatDate = (date) => date.toISOString().slice(0, 10);

// // Get month range
// const getMonthRange = (month, year) => {
//   const start = new Date(Date.UTC(year, month - 1, 1));
//   const end = new Date(Date.UTC(year, month, 0)); // last day
//   return { start, end };
// };

// // export const getAttendanceCalendar = async (req, res) => {
// //   try {
// //     const { employeeId } = req.params;
// //     const { month, year } = req.query;

// //     if (!employeeId || !month || !year) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "employeeId, month and year are required",
// //       });
// //     }

// //     const monthNum = Number(month);
// //     const yearNum = Number(year);

// //     const { start, end } = getMonthRange(monthNum, yearNum);

// //     const todayStr = formatDate(new Date());

// //     /* =========================
// //        1️⃣ EMPLOYEE BASIC INFO
// //     ========================= */
// //     const employee = await User.findById(employeeId).select(
// //       "name employeeId designation department"
// //     );

// //     if (!employee) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "Employee not found",
// //       });
// //     }

// //     /* =========================
// //        2️⃣ ATTENDANCE (PAST + COMPLETED DAYS)
// //     ========================= */
// //     const attendanceRecords = await Attendance.find({
// //       employeeId,
// //       date: {
// //         $gte: formatDate(start),
// //         $lte: formatDate(end),
// //       },
// //     }).select("date status isLate isHalfDay");

// //     /* =========================
// //        3️⃣ LEAVES
// //     ========================= */
// //     const leaves = await Leave.find({
// //       employeeId,
// //       status: "approved",
// //       fromDate: { $lte: end },
// //       toDate: { $gte: start },
// //     }).select("fromDate toDate");

// //     /* =========================
// //        4️⃣ TODAY WORK SESSION (FALLBACK)
// //     ========================= */
// //     let todaySession = null;

// //     if (
// //       new Date().getMonth() + 1 === monthNum &&
// //       new Date().getFullYear() === yearNum
// //     ) {
// //       todaySession = await WorkSession.findOne({
// //         employeeId,
// //         date: new Date(Date.UTC(yearNum, monthNum - 1, new Date().getDate())),
// //       });
// //     }

// //     /* =========================
// //        5️⃣ BUILD CALENDAR (INDUSTRY WAY)
// //     ========================= */
// //     const calendar = {};

// //     // A) Attendance records (source of truth)
// //     attendanceRecords.forEach((att) => {
// //       calendar[att.date] = {
// //         status: att.status, // PRESENT / AUTO / LEAVE
// //         isLate: att.isLate || false,
// //         isHalfDay: att.isHalfDay || false,
// //       };
// //     });

// //     // B) Today fallback from WorkSession (if attendance not created yet)
// //     if (todaySession) {
// //       const today = todayStr;

// //       if (!calendar[today]) {
// //         calendar[today] = {
// //           status:
// //             todaySession.status === "WORKING" ? "PRESENT" : "PRESENT",
// //           isLate: todaySession.isLate || false,
// //           isHalfDay: false,
// //         };
// //       }
// //     }

// //     /* =========================
// //        6️⃣ RESPONSE
// //     ========================= */
// //     return res.json({
// //       success: true,
// //       data: {
// //         employee,
// //         calendar, // YYYY-MM-DD → status
// //         leaves,
// //       },
// //     });
// //   } catch (err) {
// //     console.error("❌ getAttendanceCalendar error:", err);
// //     res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch attendance calendar",
// //     });
// //   }
// // };


// export const getAttendanceCalendar = async (req, res) => {
//   try {
//     const { employeeId } = req.params;
//     const { month, year } = req.query;

//     if (!employeeId || !month || !year) {
//       return res.status(400).json({
//         success: false,
//         message: "employeeId, month and year are required",
//       });
//     }

//     const monthStr = String(month).padStart(2, "0");

//     // 🔥 IMPORTANT: string prefix search
//     const monthPrefix = `${year}-${monthStr}`; // e.g. 2025-09

//     const employee = await User.findById(employeeId).select(
//       "name employeeId designation department"
//     );

//     if (!employee) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     const attendanceRecords = await Attendance.find({
//       employeeId,
//       date: { $regex: `^${monthPrefix}` }, // ✅ FIX
//     }).select("date status");

//     const leaves = await Leave.find({
//       employeeId,
//       status: "approved",
//     }).select("fromDate toDate");

//     const calendar = {};
//     attendanceRecords.forEach((att) => {
//       calendar[att.date] = {
//         status: att.status,
//       };
//     });

//     return res.json({
//       success: true,
//       data: {
//         employee,
//         calendar,
//         leaves,
//       },
//     });
//   } catch (err) {
//     console.error("❌ getAttendanceCalendar error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch attendance calendar",
//     });
//   }
// };




// controllers/attendanceCalendar.controller.js
import Attendance from "../models/attendance.model.js";
import User from "../models/user.model.js";
import Leave from "../models/leave.model.js";

export const getAttendanceCalendar = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { month, year } = req.query;

    if (!employeeId || !month || !year) {
      return res.status(400).json({
        success: false,
        message: "employeeId, month and year are required",
      });
    }

    const monthStr = String(month).padStart(2, "0");
    const monthPrefix = `${year}-${monthStr}`; // YYYY-MM

    // ================= EMPLOYEE =================
    const employee = await User.findById(employeeId).select(
      "name employeeId designation department"
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // ================= ATTENDANCE =================
    const attendanceRecords = await Attendance.find({
      employeeId,
      date: { $regex: `^${monthPrefix}` }, // SAFE FOR STRING DATE
    }).select("date status");

    // ================= LEAVES =================
    const leaves = await Leave.find({
      employeeId,
      status: "approved",
    }).select("fromDate toDate");

    // ================= CALENDAR =================
    const calendar = {};

    attendanceRecords.forEach((att) => {
      if (!att.date) return;

      calendar[att.date] = {
        status: att.status || "ABSENT",
      };
    });

    return res.json({
      success: true,
      data: {
        employee,
        calendar,
        leaves,
      },
    });
  } catch (err) {
    console.error("❌ getAttendanceCalendar error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance calendar",
    });
  }
};
