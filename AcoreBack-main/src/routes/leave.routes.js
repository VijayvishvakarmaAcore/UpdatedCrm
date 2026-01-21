// import express from "express";
// import {
//   applySingleLeave,
//   applyRangeLeave,
//   getLeavesByDate,
//   getLeavesByEmpId,
//   updateLeaveStatus,
//     applyEarlyLeave,
//   checkTodayEarlyLeave,
//   getPendingEarlyLeaves,
//   approveEarlyLeave
// } from "../controllers/leave.controller.js";
// import { protect } from "../middlewares/authMiddleware.js";
// import { authorize } from "../middlewares/roleMiddleware.js";
// import { hasPermission } from "../middlewares/permissionMiddleware.js";

// const router = express.Router();

// // Apply single-day leave
// router.post("/single", protect, applySingleLeave);

// // Apply range leave
// router.post("/range", protect, applyRangeLeave);

// // Get leaves by date
// router.get("/date/:date", protect, getLeavesByDate);

// // Get leaves by employee ID
// router.get("/emp/:employeeId", protect, getLeavesByEmpId);

// // Approve / Reject leave
// router.put("/status/:leaveId", protect,hasPermission('manage_leave'),  updateLeaveStatus);


// router.post('/apply-early', applyEarlyLeave);          // ✅ New
// router.get('/check-today-early/:employeeId', checkTodayEarlyLeave); // ✅ New
// router.get('/admin/pending-early', getPendingEarlyLeaves); // ✅ New
// router.put('/admin/approve-early/:leaveId', approveEarlyLeave); // ✅ New

// export default router;



// mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm

// import express from "express";
// import {
//     applySingleLeave,
//     applyRangeLeave,
//     applyEarlyLeave,
//     getAllPendingLeaves,
//     getLeaveStats,
//     updateLeaveStatus,
//     getAllLeaves,
//     getLeavesByEmpId,
//     checkTodayEarlyLeave
// } from "../controllers/leave.controller.js";
// import { protect } from "../middlewares/authMiddleware.js";
// import { hasPermission } from "../middlewares/permissionMiddleware.js";

// const router = express.Router();

// // 👤 EMPLOYEE ROUTES
// router.post("/single", protect, applySingleLeave);
// router.post("/range", protect, applyRangeLeave);
// router.post("/early", protect, applyEarlyLeave);
// router.get("/emp/:employeeId", protect, getLeavesByEmpId);
// router.get("/check-today-early/:employeeId", protect, checkTodayEarlyLeave);

// // 👨‍💼 ADMIN ROUTES
// router.get("/admin/all", protect, hasPermission('manage_leave'), getAllLeaves);
// router.get("/admin/pending", protect, hasPermission('manage_leave'), getAllPendingLeaves);
// router.get("/admin/stats", protect, hasPermission('manage_leave'), getLeaveStats);
// router.put("/admin/status/:leaveId", protect, hasPermission('manage_leave'), updateLeaveStatus);

// export default router;

import express from "express";
import {
    applySingleLeave,
    applyRangeLeave,
    applyEarlyLeave,
    getAllPendingLeaves,
    getLeaveStats,
    updateLeaveStatus,
    getAllLeaves,
    getLeavesByEmpId,
    checkTodayEarlyLeave
} from "../controllers/leave.controller.js";
import { protect } from "../middlewares/authMiddleware.js";
import { hasPermission } from "../middlewares/permissionMiddleware.js";

const router = express.Router();

// 👤 EMPLOYEE ROUTES
router.post("/single", protect, applySingleLeave);
router.post("/range", protect, applyRangeLeave);
router.post("/early", protect, applyEarlyLeave);
router.get("/emp/:employeeId", protect, getLeavesByEmpId);
router.get("/check-today-early/:employeeId", protect, checkTodayEarlyLeave);

// 👨‍💼 ADMIN ROUTES
router.get("/admin/all", protect, hasPermission('manage_leave'), getAllLeaves);
router.get("/admin/pending", protect, hasPermission('manage_leave'), getAllPendingLeaves);
router.get("/admin/stats", protect, hasPermission('manage_leave'), getLeaveStats);
router.put("/admin/status/:leaveId", protect, hasPermission('manage_leave'), updateLeaveStatus);

export default router;