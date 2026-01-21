

// import WorkSession from "../models/WorkSession.model.js";

// const REQUIRED_WORK_SECONDS = 7 * 3600; // 7 hours

// /* =========================
//    HELPERS
// ========================= */

// // Get today's date in YYYY-MM-DD format
// const getTodayDate = () => {
//   return new Date().toISOString().slice(0, 10);
// };

// // Validate seconds input
// const safeSeconds = (value) => {
//   const num = Number(value);
//   if (!num || num < 0) return 0;
//   return Math.floor(num);
// };

// /* =========================
//    1️⃣ START SESSION (PUNCH IN)
// ========================= */
// export const startSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     console.log(`🟢 Starting session for employee: ${employeeId} on ${today}`);

//     // ✅ Check if session already exists
//     const existing = await WorkSession.findOne({ employeeId, date: today });

//     if (existing) {
//       console.log("⚠️ Session already exists:", existing);
      
//       // If status is COMPLETED, don't allow restart
//       if (existing.status === "COMPLETED") {
//         return res.status(400).json({
//           success: false,
//           message: "Today's work session is already completed. You can start a new session tomorrow.",
//         });
//       }

//       // Return existing session (allow resume)
//       return res.json({
//         success: true,
//         message: "Session already started",
//         data: existing,
//       });
//     }

//     // ✅ Create new session
//     const session = await WorkSession.create({
//       employeeId,
//       date: today,
//       startAt: new Date(),
//       status: "WORKING",
//       workSeconds: 0,
//       idleSeconds: 0,
//       lastActiveAt: new Date(),
//     });

//     console.log("✅ New session created:", session);

//     return res.json({
//       success: true,
//       message: "Work session started",
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ startSession error:", err);
//     res.status(500).json({ 
//       success: false, 
//       message: "Failed to start session",
//       error: err.message 
//     });
//   }
// };

// /* =========================
//    2️⃣ GET TODAY SESSION (RESUME)
// ========================= */
// export const getTodaySession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     console.log(`🔄 Fetching session for employee: ${employeeId} on ${today}`);

//     const session = await WorkSession.findOne({ employeeId, date: today });

//     if (!session) {
//       console.log("⚪ No session found");
//       return res.json({ 
//         success: true, 
//         started: false 
//       });
//     }

//     // ✅ If session is COMPLETED, treat as not started
//     if (session.status === "COMPLETED") {
//       console.log("✅ Session completed earlier today");
//       return res.json({ 
//         success: true, 
//         started: false,
//         message: "Today's session already completed"
//       });
//     }

//     console.log("🔄 Active session found:", {
//       status: session.status,
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//     });

//     return res.json({
//       success: true,
//       started: true,
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ getTodaySession error:", err);
//     res.status(500).json({ 
//       success: false, 
//       message: "Failed to fetch session",
//       error: err.message 
//     });
//   }
// };

// /* =========================
//    3️⃣ UPDATE SESSION (ACTIVE / IDLE)
// ========================= */
// export const updateSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { state, seconds } = req.body;
//     const today = getTodayDate();

//     console.log(`📊 Update request: ${state} - ${seconds}s for ${employeeId}`);

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     // ✅ No active session
//     if (!session) {
//       console.log("❌ No active session found");
//       return res.status(400).json({
//         success: false,
//         message: "No active work session",
//       });
//     }

//     const sec = safeSeconds(seconds);

//     // ✅ Ignore zero or invalid seconds
//     if (sec === 0) {
//       return res.json({ 
//         success: true,
//         data: {
//           workSeconds: session.workSeconds,
//           idleSeconds: session.idleSeconds,
//         }
//       });
//     }

//     // ✅ Update work or idle seconds
//     if (state === "ACTIVE") {
//       session.workSeconds += sec;
//       session.lastActiveAt = new Date();
//       console.log(`✅ Added ${sec}s to ACTIVE (total: ${session.workSeconds}s)`);
//     } else if (state === "IDLE") {
//       session.idleSeconds += sec;
//       session.lastIdleAt = new Date();
//       console.log(`✅ Added ${sec}s to IDLE (total: ${session.idleSeconds}s)`);
//     }

//     await session.save();

//     return res.json({
//       success: true,
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//       },
//     });
//   } catch (err) {
//     console.error("❌ updateSession error:", err);
//     res.status(500).json({ 
//       success: false, 
//       message: "Failed to update session",
//       error: err.message 
//     });
//   }
// };

// /* =========================
//    4️⃣ END SESSION (PUNCH OUT)
// ========================= */
// export const endSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     console.log(`🔴 End session request for ${employeeId} on ${today}`);

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     // ✅ No active session
//     if (!session) {
//       console.log("❌ No active session to end");
//       return res.status(400).json({
//         success: false,
//         message: "No active session to end",
//       });
//     }

//     // ✅ Check 7-hour requirement
//     console.log(`⏱️ Work seconds: ${session.workSeconds} / ${REQUIRED_WORK_SECONDS}`);

//     if (session.workSeconds < REQUIRED_WORK_SECONDS) {
//       const remainingSeconds = REQUIRED_WORK_SECONDS - session.workSeconds;
//       const remainingHours = (remainingSeconds / 3600).toFixed(2);
      
//       console.log(`❌ 7-hour requirement not met (${remainingHours}h remaining)`);
      
//       return res.status(403).json({
//         success: false,
//         message: `Cannot punch out. Complete ${remainingHours} more hours.`,
//         remainingSeconds,
//       });
//     }

//     // ✅ Calculate overtime
//     const overtime =
//       session.workSeconds > REQUIRED_WORK_SECONDS
//         ? session.workSeconds - REQUIRED_WORK_SECONDS
//         : 0;

//     session.overtimeSeconds = overtime;
//     session.endAt = new Date();
//     session.status = "COMPLETED";

//     await session.save();

//     console.log("✅ Session completed:", {
//       workSeconds: session.workSeconds,
//       overtimeSeconds: overtime,
//     });

//     return res.json({
//       success: true,
//       message: "Work session completed successfully",
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         overtimeSeconds: overtime,
//         startAt: session.startAt,
//         endAt: session.endAt,
//       },
//     });
//   } catch (err) {
//     console.error("❌ endSession error:", err);
//     res.status(500).json({ 
//       success: false, 
//       message: "Failed to end session",
//       error: err.message 
//     });
//   }
// };



// ##########################################################################################################################



// import WorkSession from "../models/WorkSession.model.js";
// import User from "../models/user.model.js";
// import { io } from "../app.js";
// import Attendance from "../models/attendance.model.js";


// const REQUIRED_WORK_SECONDS = 7 * 3600;

// /* =========================
//    HELPERS
// ========================= */

// // YYYY-MM-DD (timezone safe)
// const getTodayDate = () => {
//   return new Date().toISOString().slice(0, 10);
// };

// // Validate seconds input
// const safeSeconds = (value) => {
//   const num = Number(value);
//   if (!num || num < 0) return 0;
//   return Math.floor(num);
// };

// /* =========================
//    1️⃣ START SESSION (PUNCH IN)
// ========================= */
// export const startSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     // Check existing session
//     let session = await WorkSession.findOne({ employeeId, date: today });

//     // Fetch employee (for admin grid name)
//     const user = await User.findById(employeeId).select("name email");

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     // If session already exists
//     if (session) {
//       // If already completed, block re-start
//       if (session.status === "COMPLETED") {
//         return res.status(400).json({
//           success: false,
//           message: "Today's session already completed",
//         });
//       }

//       // Resume existing session
//       return res.json({
//         success: true,
//         message: "Session already started",
//         data: session,
//       });
//     }

//     // Create new session
//     session = await WorkSession.create({
//       employeeId,
//       date: today,
//       startAt: new Date(),
//       status: "WORKING",
//       workSeconds: 0,
//       idleSeconds: 0,
//       lastActiveAt: new Date(),
//     });

//     // 🔥 ADMIN LIVE ADD (WITH NAME)
//     io.emit("admin-live-add", {
//       employeeId,
//       name: user.name,
//       email: user.email,
//       status: "ACTIVE",
//       startAt: session.startAt,
//       workSeconds: 0,
//       idleSeconds: 0,
//     });

//     return res.json({
//       success: true,
//       message: "Work session started",
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ startSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to start session",
//     });
//   }
// };

// /* =========================
//    2️⃣ GET TODAY SESSION
// ========================= */
// export const getTodaySession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({ employeeId, date: today });

//     if (!session || session.status === "COMPLETED") {
//       return res.json({
//         success: true,
//         started: false,
//       });
//     }

//     return res.json({
//       success: true,
//       started: true,
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ getTodaySession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch session",
//     });
//   }
// };

// /* =========================
//    3️⃣ UPDATE SESSION (ACTIVE / IDLE)
// ========================= */
// export const updateSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { state, seconds } = req.body;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active work session",
//       });
//     }

//     const sec = safeSeconds(seconds);
//     if (sec === 0) {
//       return res.json({ success: true });
//     }

//     if (state === "ACTIVE") {
//       session.workSeconds += sec;
//       session.lastActiveAt = new Date();
//     } else if (state === "IDLE") {
//       session.idleSeconds += sec;
//       session.lastIdleAt = new Date();
//     }

//     await session.save();

//     // 🔄 ADMIN LIVE UPDATE
//     io.emit("admin-live-update", {
//       employeeId,
//       status: state, // ACTIVE | IDLE
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//     });

//     return res.json({
//       success: true,
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//       },
//     });
//   } catch (err) {
//     console.error("❌ updateSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Update failed",
//     });
//   }
// };

// /* =========================
//    4️⃣ END SESSION (PUNCH OUT)
// ========================= */
// // export const endSession = async (req, res) => {
// //   try {
// //     const employeeId = req.user.id;
// //     const today = getTodayDate();

// //     const session = await WorkSession.findOne({
// //       employeeId,
// //       date: today,
// //       status: "WORKING",
// //     });

// //     if (!session) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "No active session to end",
// //       });
// //     }


// // // 🔍 Check Early Leave Approval
// // const todayDate = new Date().toISOString().slice(0, 10);

// // const attendance = await Attendance.findOne({
// //   employeeId: employeeId,   // same user
// //   date: todayDate,
// //   isPartialLeave: true
// // });

// // // If early leave approved → allow punch out
// // const isEarlyLeaveApproved = !!attendance;





// //     // 7 hour rule
// //     // if (session.workSeconds < REQUIRED_WORK_SECONDS) {
// //     //   return res.status(403).json({
// //     //     success: false,
// //     //     message: "7 hours active work not completed",
// //     //     remainingSeconds:
// //     //       REQUIRED_WORK_SECONDS - session.workSeconds,
// //     //   });
// //     // }



// //     if (
// //   session.workSeconds < REQUIRED_WORK_SECONDS &&
// //   !isEarlyLeaveApproved
// // ) {
// //   return res.status(403).json({
// //     success: false,
// //     message: "7 hours active work not completed",
// //     reason: "NO_EARLY_LEAVE_APPROVAL"
// //   });
// // }



// // io.emit("admin-live-update", {
// //   employeeId,
// //   status: "COMPLETED",
// //   reason: "EARLY_LEAVE_APPROVED"
// // });


// //     const overtime =
// //       session.workSeconds > REQUIRED_WORK_SECONDS
// //         ? session.workSeconds - REQUIRED_WORK_SECONDS
// //         : 0;

// //     session.overtimeSeconds = overtime;
// //     session.endAt = new Date();
// //     session.status = "COMPLETED";

// //     await session.save();

// //     // 🔴 ADMIN STATUS UPDATE (REMOVE ❌ NAHI)
// //     io.emit("admin-live-update", {
// //       employeeId,
// //       status: "COMPLETED",
// //       workSeconds: session.workSeconds,
// //       idleSeconds: session.idleSeconds,
// //       endAt: session.endAt,
// //     });

// //     return res.json({
// //       success: true,
// //       message: "Work session completed",
// //       data: {
// //         workSeconds: session.workSeconds,
// //         idleSeconds: session.idleSeconds,
// //         overtimeSeconds: overtime,
// //         startAt: session.startAt,
// //         endAt: session.endAt,
// //       },
// //     });
// //   } catch (err) {
// //     console.error("❌ endSession error:", err);
// //     res.status(500).json({
// //       success: false,
// //       message: "End session failed",
// //     });
// //   }
// // };



// // export const endSession = async (req, res) => {
// //   try {
// //     const employeeId = req.user.id;
// //     const today = getTodayDate();

// //     const session = await WorkSession.findOne({
// //       employeeId,
// //       date: today,
// //       status: "WORKING",
// //     });

// //     if (!session) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "No active session to end",
// //       });
// //     }

// //     // 🔍 Early Leave Check (Date-safe)
// //     const startOfDay = new Date();
// //     startOfDay.setHours(0, 0, 0, 0);

// //     const endOfDay = new Date();
// //     endOfDay.setHours(23, 59, 59, 999);

// //     const attendance = await Attendance.findOne({
// //       employeeId,
// //       date: { $gte: startOfDay, $lte: endOfDay },
// //       isPartialLeave: true,
// //     });

// //     const isEarlyLeaveApproved = !!attendance;

// //     // ⛔ 7 hour rule (bypass only if early leave)
// //     if (
// //       session.workSeconds < REQUIRED_WORK_SECONDS &&
// //       !isEarlyLeaveApproved
// //     ) {
// //       return res.status(403).json({
// //         success: false,
// //         message: "7 hours active work not completed",
// //         reason: "NO_EARLY_LEAVE_APPROVAL",
// //       });
// //     }

// //     // ✅ Complete session
// //     const overtime =
// //       session.workSeconds > REQUIRED_WORK_SECONDS
// //         ? session.workSeconds - REQUIRED_WORK_SECONDS
// //         : 0;

// //     session.overtimeSeconds = overtime;
// //     session.endAt = new Date();
// //     session.status = "COMPLETED";

// //     await session.save();

// //     // 🔴 SINGLE SOCKET UPDATE (FINAL)
// //     io.emit("admin-live-update", {
// //       employeeId,
// //       status: "COMPLETED",
// //       workSeconds: session.workSeconds,
// //       idleSeconds: session.idleSeconds,
// //       endAt: session.endAt,
// //       reason: isEarlyLeaveApproved ? "EARLY_LEAVE_APPROVED" : null,
// //     });

// //     return res.json({
// //       success: true,
// //       message: "Work session completed",
// //       data: session,
// //     });
// //   } catch (err) {
// //     console.error("❌ endSession error:", err);
// //     res.status(500).json({
// //       success: false,
// //       message: "End session failed",
// //     });
// //   }
// // };


// // mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm


// export const endSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = new Date();
//     today.setUTCHours(0, 0, 0, 0);

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active session to end",
//       });
//     }

//     // 🔍 Check Early Leave Approval
//     const startOfDay = new Date();
//     startOfDay.setUTCHours(0, 0, 0, 0);
    
//     const endOfDay = new Date(startOfDay);
//     endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

//     // 1. Check if early leave is approved
//     const earlyLeave = await Leave.findOne({
//       employeeId,
//       isEarlyLeave: true,
//       status: "approved",
//       earlyLeaveApproved: true,
//       fromDate: { $gte: startOfDay, $lt: endOfDay }
//     });

//     // 2. Check if partial attendance already exists
//     const partialAttendance = await Attendance.findOne({
//       employeeId,
//       date: { $gte: startOfDay, $lt: endOfDay },
//       isPartialLeave: true
//     });

//     const isEarlyLeaveApproved = !!earlyLeave && !partialAttendance;

//     // ⛔ 7 hour rule (bypass only if early leave approved AND no attendance record)
//     if (
//       session.workSeconds < REQUIRED_WORK_SECONDS &&
//       !isEarlyLeaveApproved
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "7 hours active work not completed",
//         reason: "NO_EARLY_LEAVE_APPROVAL",
//         remainingSeconds: REQUIRED_WORK_SECONDS - session.workSeconds
//       });
//     }

//     // ✅ Complete session
//     const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);

//     session.overtimeSeconds = overtime;
//     session.endAt = new Date();
//     session.status = "COMPLETED";

//     await session.save();

//     // ✅ Create Attendance Record
//     const attendanceData = {
//       employeeId,
//       employeeName: req.user.name,
//       date: startOfDay,
//       checkIn: session.startAt,
//       checkOut: session.endAt,
//       workHours: session.workSeconds / 3600,
//       idleHours: session.idleSeconds / 3600,
//       overtimeHours: overtime / 3600,
//       status: "present"
//     };

//     // If early leave approved, mark as partial
//     if (isEarlyLeaveApproved) {
//       attendanceData.isPartialLeave = true;
//       attendanceData.partialLeaveReason = earlyLeave.earlyLeaveReason;
//       attendanceData.partialLeaveTime = earlyLeave.earlyLeaveTime;
//       attendanceData.leaveType = "early";
//       attendanceData.workHours = session.workSeconds / 3600;
      
//       // Also mark the early leave as used
//       earlyLeave.earlyLeaveUsed = true;
//       await earlyLeave.save();
//     }

//     await Attendance.create(attendanceData);

//     // 🔴 Socket update
//     io.emit("admin-live-update", {
//       employeeId,
//       status: "COMPLETED",
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//       endAt: session.endAt,
//       isEarlyLeave: isEarlyLeaveApproved
//     });

//     return res.json({
//       success: true,
//       message: "Work session completed",
//       data: {
//         ...session.toObject(),
//         isEarlyLeave: isEarlyLeaveApproved,
//         earlyLeaveTime: isEarlyLeaveApproved ? earlyLeave.earlyLeaveTime : null
//       },
//     });
//   } catch (err) {
//     console.error("❌ endSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "End session failed",
//     });
//   }
// };



// %%%%%%%%%%%%%%%%%



// import WorkSession from "../models/WorkSession.model.js";
// import User from "../models/user.model.js";
// import { io } from "../app.js";
// import Attendance from "../models/attendance.model.js";
// import Leave from "../models/leave.model.js";

// const REQUIRED_WORK_SECONDS = 7 * 3600;

// /* =========================
//    HELPERS
// ========================= */

// // YYYY-MM-DD (timezone safe)
// const getTodayDate = () => {
//   const today = new Date();
//   today.setUTCHours(0, 0, 0, 0);
//   return today;
// };

// // Validate seconds input
// const safeSeconds = (value) => {
//   const num = Number(value);
//   if (!num || num < 0) return 0;
//   return Math.floor(num);
// };

// /* =========================
//    1️⃣ START SESSION (PUNCH IN)
// ========================= */
// export const startSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     // Check existing session
//     let session = await WorkSession.findOne({ employeeId, date: today });

//     // Fetch employee (for admin grid name)
//     const user = await User.findById(employeeId).select("name email");

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     // If session already exists
//     if (session) {
//       // If already completed, block re-start
//       if (session.status === "COMPLETED") {
//         return res.status(400).json({
//           success: false,
//           message: "Today's session already completed",
//         });
//       }

//       // Resume existing session
//       console.log(`✅ [BACKEND] Resuming session with ${session.workSeconds}s`);
//       return res.json({
//         success: true,
//         message: "Session already started",
//         data: session,
//       });
//     }

//     // Create new session
//     session = await WorkSession.create({
//       employeeId,
//       date: today,
//       startAt: new Date(),
//       status: "WORKING",
//       workSeconds: 0,
//       idleSeconds: 0,
//       lastActiveAt: new Date(),
//     });

//     // 🔥 ADMIN LIVE ADD (WITH NAME)
//     io.emit("admin-live-add", {
//       employeeId,
//       name: user.name,
//       email: user.email,
//       status: "ACTIVE",
//       startAt: session.startAt,
//       workSeconds: 0,
//       idleSeconds: 0,
//       totalSeconds: 0, // ✅ NEW
//     });

//     console.log(`✅ [BACKEND] New session created for ${user.name}`);

//     return res.json({
//       success: true,
//       message: "Work session started",
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ startSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to start session",
//     });
//   }
// };

// /* =========================
//    2️⃣ GET TODAY SESSION
// ========================= */
// export const getTodaySession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({ employeeId, date: today });

//     if (!session || session.status === "COMPLETED") {
//       return res.json({
//         success: true,
//         started: false,
//       });
//     }

//     console.log(`✅ [BACKEND] Found session: ${session.workSeconds}s work, ${session.idleSeconds}s idle`);

//     return res.json({
//       success: true,
//       started: true,
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ getTodaySession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch session",
//     });
//   }
// };

// /* =========================
//    3️⃣ UPDATE SESSION (ACTIVE / IDLE)
// ========================= */
// export const updateSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { state, seconds } = req.body;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active work session",
//       });
//     }

//     const sec = safeSeconds(seconds);
//     if (sec === 0) {
//       return res.json({ success: true });
//     }

//     if (state === "ACTIVE") {
//       session.workSeconds += sec;
//       session.lastActiveAt = new Date();
//     } else if (state === "IDLE") {
//       session.idleSeconds += sec;
//       session.lastIdleAt = new Date();
//     }

//     await session.save();

//     const totalSeconds = session.workSeconds + session.idleSeconds;

//     console.log(`📊 [BACKEND] Updated: ${state} +${sec}s | Total: ${totalSeconds}s (${(totalSeconds/3600).toFixed(2)}h)`);

//     // 🔄 ADMIN LIVE UPDATE
//     io.emit("admin-live-update", {
//       employeeId,
//       status: state, // ACTIVE | IDLE
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//       totalSeconds: totalSeconds, // ✅ CRITICAL
//     });

//     return res.json({
//       success: true,
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         totalSeconds: totalSeconds, // ✅ NEW
//       },
//     });
//   } catch (err) {
//     console.error("❌ updateSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Update failed",
//     });
//   }
// };

// /* =========================
//    4️⃣ END SESSION (PUNCH OUT)
// ========================= */
// export const endSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active session to end",
//       });
//     }

//     // 🔍 Check Early Leave Approval
//     const startOfDay = new Date();
//     startOfDay.setUTCHours(0, 0, 0, 0);
    
//     const endOfDay = new Date(startOfDay);
//     endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

//     // 1. Check if early leave is approved
//     const earlyLeave = await Leave.findOne({
//       employeeId,
//       isEarlyLeave: true,
//       status: "approved",
//       earlyLeaveApproved: true,
//       fromDate: { $gte: startOfDay, $lt: endOfDay }
//     });

//     // 2. Check if partial attendance already exists
//     const partialAttendance = await Attendance.findOne({
//       employeeId,
//       date: { $gte: startOfDay, $lt: endOfDay },
//       isPartialLeave: true
//     });

//     const isEarlyLeaveApproved = !!earlyLeave && !partialAttendance;

//     // ⛔ 7 hour rule (bypass only if early leave approved AND no attendance record)
//     if (
//       session.workSeconds < REQUIRED_WORK_SECONDS &&
//       !isEarlyLeaveApproved
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "7 hours active work not completed",
//         reason: "NO_EARLY_LEAVE_APPROVAL",
//         remainingSeconds: REQUIRED_WORK_SECONDS - session.workSeconds
//       });
//     }

//     // ✅ Complete session
//     const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);

//     session.overtimeSeconds = overtime;
//     session.endAt = new Date();
//     session.status = "COMPLETED";

//     await session.save();

//     // ✅ Create Attendance Record
//     const attendanceData = {
//       employeeId,
//       employeeName: req.user.name,
//       date: startOfDay,
//       checkIn: session.startAt,
//       checkOut: session.endAt,
//       workHours: session.workSeconds / 3600,
//       idleHours: session.idleSeconds / 3600,
//       overtimeHours: overtime / 3600,
//       status: "present"
//     };

//     // If early leave approved, mark as partial
//     if (isEarlyLeaveApproved) {
//       attendanceData.isPartialLeave = true;
//       attendanceData.partialLeaveReason = earlyLeave.earlyLeaveReason;
//       attendanceData.partialLeaveTime = earlyLeave.earlyLeaveTime;
//       attendanceData.leaveType = "early";
//       attendanceData.workHours = session.workSeconds / 3600;
      
//       // Also mark the early leave as used
//       earlyLeave.earlyLeaveUsed = true;
//       await earlyLeave.save();
//     }

//     await Attendance.create(attendanceData);

//     // 🔴 Socket update
//     io.emit("admin-live-update", {
//       employeeId,
//       status: "COMPLETED",
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//       totalSeconds: session.workSeconds + session.idleSeconds,
//       endAt: session.endAt,
//       isEarlyLeave: isEarlyLeaveApproved
//     });

//     console.log(`✅ [BACKEND] Session ended: ${(session.workSeconds/3600).toFixed(2)}h work, ${(session.idleSeconds/3600).toFixed(2)}h idle`);

//     return res.json({
//       success: true,
//       message: "Work session completed",
//       data: {
//         ...session.toObject(),
//         isEarlyLeave: isEarlyLeaveApproved,
//         earlyLeaveTime: isEarlyLeaveApproved ? earlyLeave.earlyLeaveTime : null
//       },
//     });
//   } catch (err) {
//     console.error("❌ endSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "End session failed",
//     });
//   }
// };




// *****************************************************************&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&


// import WorkSession from "../models/WorkSession.model.js";
// import User from "../models/user.model.js";
// import { io } from "../app.js";
// import Attendance from "../models/attendance.model.js";
// import Leave from "../models/leave.model.js";

// const REQUIRED_WORK_SECONDS = 7 * 3600;

// /* =========================
//    HELPERS
// ========================= */

// // YYYY-MM-DD (timezone safe)
// const getTodayDate = () => {
//   const today = new Date();
//   today.setUTCHours(0, 0, 0, 0);
//   return today;
// };

// // Validate seconds input
// const safeSeconds = (value) => {
//   const num = Number(value);
//   if (!num || num < 0) return 0;
//   return Math.floor(num);
// };

// /* =========================
//    1️⃣ START SESSION (PUNCH IN)
// ========================= */
// export const startSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     // Check existing session
//     let session = await WorkSession.findOne({ employeeId, date: today });

//     // Fetch employee (for admin grid name)
//     const user = await User.findById(employeeId).select("name email");

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     // If session already exists
//     if (session) {
//       // If already completed, block re-start
//       if (session.status === "COMPLETED") {
//         return res.status(400).json({
//           success: false,
//           message: "Today's session already completed",
//         });
//       }

//       // Resume existing session
//       console.log(`✅ [BACKEND] Resuming session with ${session.workSeconds}s`);
//       return res.json({
//         success: true,
//         message: "Session already started",
//         data: session,
//       });
//     }

//     // Create new session
//     session = await WorkSession.create({
//       employeeId,
//       date: today,
//       startAt: new Date(),
//       status: "WORKING",
//       workSeconds: 0,
//       idleSeconds: 0,
//       lastActiveAt: new Date(),
//     });

//     // 🔥 ADMIN LIVE ADD (WITH NAME)
//     io.emit("admin-live-add", {
//       employeeId,
//       name: user.name,
//       email: user.email,
//       status: "ACTIVE",
//       startAt: session.startAt,
//       workSeconds: 0,
//       idleSeconds: 0,
//       totalSeconds: 0,
//     });

//     console.log(`✅ [BACKEND] New session created for ${user.name}`);

//     return res.json({
//       success: true,
//       message: "Work session started",
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ startSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to start session",
//     });
//   }
// };

// /* =========================
//    2️⃣ GET TODAY SESSION
// ========================= */
// // export const getTodaySession = async (req, res) => {
// //   try {
// //     const employeeId = req.user.id;
// //     const today = getTodayDate();

// //     const session = await WorkSession.findOne({ employeeId, date: today });

// //     if (!session || session.status === "COMPLETED") {
// //       return res.json({
// //         success: true,
// //         started: false,
// //       });
// //     }

// //     console.log(`✅ [BACKEND] Found session: ${session.workSeconds}s work, ${session.idleSeconds}s idle`);

// //     return res.json({
// //       success: true,
// //       started: true,
// //       data: session,
// //     });
// //   } catch (err) {
// //     console.error("❌ getTodaySession error:", err);
// //     res.status(500).json({
// //       success: false,
// //       message: "Failed to fetch session",
// //     });
// //   }
// // };


// // 17/01
// export const getTodaySession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({ employeeId, date: today });

//     if (!session || session.status === "COMPLETED") {
//       return res.json({
//         success: true,
//         started: false,
//       });
//     }

//     // ✅ ADD THIS PART (YAHI ADD KARNA HAI)
//     const currentState =
//       session.lastIdleAt &&
//       session.lastActiveAt &&
//       session.lastIdleAt > session.lastActiveAt
//         ? "IDLE"
//         : "ACTIVE";

//     console.log(
//       `✅ [BACKEND] Found session: ${session.workSeconds}s work, ${session.idleSeconds}s idle | State: ${currentState}`
//     );

//     // ✅ MODIFY RETURN
//     return res.json({
//       success: true,
//       started: true,
//       data: {
//         ...session.toObject(),
//         currentState, // 👈 FRONTEND KO YAHI CHAHIYE
//       },
//     });
//   } catch (err) {
//     console.error("❌ getTodaySession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch session",
//     });
//   }
// };





// /* =========================
//    3️⃣ UPDATE SESSION (ACTIVE / IDLE)
// ========================= */
// export const updateSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { state, seconds } = req.body;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active work session",
//       });
//     }

//     const sec = safeSeconds(seconds);
//     if (sec === 0) {
//       return res.json({ success: true });
//     }

//     if (state === "ACTIVE") {
//       session.workSeconds += sec;
//       session.lastActiveAt = new Date();
//     } else if (state === "IDLE") {
//       session.idleSeconds += sec;
//       session.lastIdleAt = new Date();
//     }

//     await session.save();

//     const totalSeconds = session.workSeconds + session.idleSeconds;

//     console.log(`📊 [BACKEND] Updated: ${state} +${sec}s | Total: ${totalSeconds}s (${(totalSeconds/3600).toFixed(2)}h)`);

//     // 🔄 ADMIN LIVE UPDATE
//     io.emit("admin-live-update", {
//       employeeId,
//       status: state, // ACTIVE | IDLE
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//       totalSeconds: totalSeconds,
//     });

//     return res.json({
//       success: true,
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         totalSeconds: totalSeconds,
//       },
//     });
//   } catch (err) {
//     console.error("❌ updateSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Update failed",
//     });
//   }
// };

// /* =========================
//    4️⃣ END SESSION (PUNCH OUT)
// ========================= */
// export const endSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active session to end",
//       });
//     }

//     // 🔍 Check Early Leave Approval
//     const startOfDay = new Date();
//     startOfDay.setUTCHours(0, 0, 0, 0);
    
//     const endOfDay = new Date(startOfDay);
//     endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

//     // 1. Check if early leave is approved
//     const earlyLeave = await Leave.findOne({
//       employeeId,
//       isEarlyLeave: true,
//       status: "approved",
//       earlyLeaveApproved: true,
//       fromDate: { $gte: startOfDay, $lt: endOfDay }
//     });

//     // 2. Check if partial attendance already exists
//     const partialAttendance = await Attendance.findOne({
//       employeeId,
//       date: { $gte: startOfDay, $lt: endOfDay },
//       isPartialLeave: true
//     });

//     const isEarlyLeaveApproved = !!earlyLeave && !partialAttendance;

//     // ⛔ 7 hour rule (bypass only if early leave approved AND no attendance record)
//     if (
//       session.workSeconds < REQUIRED_WORK_SECONDS &&
//       !isEarlyLeaveApproved
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "7 hours active work not completed",
//         reason: "NO_EARLY_LEAVE_APPROVAL",
//         remainingSeconds: REQUIRED_WORK_SECONDS - session.workSeconds
//       });
//     }

//     // ✅ Complete session
//     const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);

//     session.overtimeSeconds = overtime;
//     session.endAt = new Date();
//     session.status = "COMPLETED";

//     await session.save();

//     // ✅ Create Attendance Record
//     const attendanceData = {
//       employeeId,
//       employeeName: req.user.name,
//       date: startOfDay,
//       checkIn: session.startAt,
//       checkOut: session.endAt,
//       workHours: session.workSeconds / 3600,
//       idleHours: session.idleSeconds / 3600,
//       overtimeHours: overtime / 3600,
//       status: "present"
//     };

//     // If early leave approved, mark as partial
//     if (isEarlyLeaveApproved) {
//       attendanceData.isPartialLeave = true;
//       attendanceData.partialLeaveReason = earlyLeave.earlyLeaveReason;
//       attendanceData.partialLeaveTime = earlyLeave.earlyLeaveTime;
//       attendanceData.leaveType = "early";
//       attendanceData.workHours = session.workSeconds / 3600;
      
//       // Also mark the early leave as used
//       earlyLeave.earlyLeaveUsed = true;
//       await earlyLeave.save();
//     }

//     await Attendance.create(attendanceData);

//     // 🔴 Socket update
//     io.emit("admin-live-update", {
//       employeeId,
//       status: "COMPLETED",
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//       totalSeconds: session.workSeconds + session.idleSeconds,
//       endAt: session.endAt,
//       isEarlyLeave: isEarlyLeaveApproved
//     });

//     console.log(`✅ [BACKEND] Session ended: ${(session.workSeconds/3600).toFixed(2)}h work, ${(session.idleSeconds/3600).toFixed(2)}h idle`);

//     return res.json({
//       success: true,
//       message: "Session completed successfully",
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         overtimeSeconds: session.overtimeSeconds,
//         isEarlyLeave: isEarlyLeaveApproved
//       }
//     });
//   } catch (err) {
//     console.error("❌ endSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to end session",
//     });
//   }
// };



// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&*********************************************************************


// import WorkSession from "../models/WorkSession.model.js";
// import User from "../models/user.model.js";
// import { io } from "../app.js";
// import Attendance from "../models/attendance.model.js";
// import Leave from "../models/leave.model.js";

// const REQUIRED_WORK_SECONDS = 7 * 3600;

// /* =========================
//    HELPERS
// ========================= */

// // YYYY-MM-DD (timezone safe)
// const getTodayDate = () => {
//   const today = new Date();
//   today.setUTCHours(0, 0, 0, 0);
//   return today;
// };

// // Validate seconds input
// const safeSeconds = (value) => {
//   const num = Number(value);
//   if (!num || num < 0) return 0;
//   return Math.floor(num);
// };


// const isLatePunchIn = (punchInTime) => {
//   const punch = new Date(punchInTime);

//   const lateTime = new Date(punch);
//   lateTime.setHours(10, 30, 0, 0); // ⏰ 10:30 AM

//   return punch > lateTime;
// };


// /* =========================
//    1️⃣ START SESSION (PUNCH IN)
// ========================= */
// export const startSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     // Check existing session
//     let session = await WorkSession.findOne({ employeeId, date: today });

//     // Fetch employee (for admin grid name)
//     const user = await User.findById(employeeId).select("name email");

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     // If session already exists
//     if (session) {
//       // If already completed, block re-start
//       if (session.status === "COMPLETED") {
//         return res.status(400).json({
//           success: false,
//           message: "Today's session already completed",
//         });
//       }

//       // Resume existing session
//       console.log(`✅ [BACKEND] Resuming session with ${session.workSeconds}s`);
//       return res.json({
//         success: true,
//         message: "Session already started",
//         data: session,
//       });
//     }

//     const punchInTime = new Date();
// const isLate = isLatePunchIn(punchInTime);
//     // Create new session
//     session = await WorkSession.create({
//       employeeId,
//       date: today,
//       startAt: new Date(),
//       status: "WORKING",
//       workSeconds: 0,
//       idleSeconds: 0,
//       isLate: isLate,
//       lastActiveAt: new Date(),

//     });

//     const dateStr = new Date().toISOString().slice(0, 10);
// // ✅ CREATE ATTENDANCE ON PUNCH IN (VERY IMPORTANT)
// const existingAttendance = await Attendance.findOne({
//   employeeId,
//   date: dateStr,
// });

// if (!existingAttendance) {
//   await Attendance.create({
//     employeeId,
//     date: dateStr,
//     punchInAt: session.startAt,
//     status: "ACTIVE",          // 👈 यही calendar में PRESENT बनेगा
//     isLate: isLate,
//   });
// }


//     // 🔥 ADMIN LIVE ADD (WITH NAME)
//     // io.emit("admin-live-add", {
//     //   employeeId,
//     //   name: user.name,
//     //   email: user.email,
//     //   status: "ACTIVE",
//     //   startAt: session.startAt,
//     //   workSeconds: 0,
//     //   idleSeconds: 0,
//     //   isLate: isLate,
//     // });

//     // NEW (attendance dashboard)
// io.emit("attendance-checkin", {
//   employeeId,
//   name: user.name,
//   email: user.email,
//   status: "ACTIVE",
//   checkIn: session.startAt,
//   isLate,
// });

// // OLD (existing admin / legacy screens)
// io.emit("admin-live-update", {
//   employeeId,
//   status: "ACTIVE",
//   startAt: session.startAt,
//   workSeconds: 0,
//   idleSeconds: 0,
//   isLate,
// });


//     console.log(`✅ [BACKEND] New session created for ${user.name}`);

//     return res.json({
//       success: true,
//       message: "Work session started",
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ startSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to start session",
//     });
//   }
// };

// /* =========================
//    2️⃣ GET TODAY SESSION
// ========================= */
// export const getTodaySession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({ employeeId, date: today });

//     if (!session || session.status === "COMPLETED") {
//       return res.json({
//         success: true,
//         started: false,
//       });
//     }

//     const currentState =
//       session.lastIdleAt &&
//       session.lastActiveAt &&
//       session.lastIdleAt > session.lastActiveAt
//         ? "IDLE"
//         : "ACTIVE";

//     console.log(
//       `✅ [BACKEND] Found session: ${session.workSeconds}s work, ${session.idleSeconds}s idle | State: ${currentState}`
//     );

//     return res.json({
//       success: true,
//       started: true,
//       data: {
//         ...session.toObject(),
//         currentState,
//       },
//     });
//   } catch (err) {
//     console.error("❌ getTodaySession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch session",
//     });
//   }
// };

// /* =========================
//    3️⃣ UPDATE SESSION (ACTIVE / IDLE)
// ========================= */
// export const updateSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { state, seconds } = req.body;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active work session",
//       });
//     }

//     const sec = safeSeconds(seconds);
//     if (sec === 0) {
//       return res.json({ success: true });
//     }

//     if (state === "ACTIVE") {
//       session.workSeconds += sec;
//       session.lastActiveAt = new Date();
//     } else if (state === "IDLE") {
//       session.idleSeconds += sec;
//       session.lastIdleAt = new Date();
//     }

//     await session.save();

//     const totalSeconds = session.workSeconds + session.idleSeconds;

//     console.log(`📊 [BACKEND] Updated: ${state} +${sec}s | Total: ${totalSeconds}s (${(totalSeconds/3600).toFixed(2)}h)`);

//     // 🔄 ADMIN LIVE UPDATE
//     io.emit("admin-live-update", {
//       employeeId,
//       status: state,
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//       totalSeconds: totalSeconds,
//     });

//     return res.json({
//       success: true,
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ updateSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Update failed",
//     });
//   }
// };

// /* =========================
//    4️⃣ END SESSION (PUNCH OUT)
// ========================= */
// // export const endSession = async (req, res) => {
// //   try {
// //     const employeeId = req.user.id;
// //     const today = getTodayDate();

// //     const session = await WorkSession.findOne({
// //       employeeId,
// //       date: today,
// //       status: "WORKING",
// //     });

// //     if (!session) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "No active session to end",
// //       });
// //     }

// //     // 🔍 Check Early Leave Approval
// //     const startOfDay = new Date(today);
// //     const endOfDay = new Date(today);
// //     endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

// //     const earlyLeave = await Leave.findOne({
// //       employeeId,
// //       isEarlyLeave: true,
// //       status: "approved",
// //       fromDate: { $gte: startOfDay, $lt: endOfDay },
// //     });

// //     const isEarlyLeaveApproved = !!earlyLeave;

// //     // ⛔ 7 hour rule (bypass only if early leave approved)
// //     if (
// //       session.workSeconds < REQUIRED_WORK_SECONDS &&
// //       !isEarlyLeaveApproved
// //     ) {
// //       return res.status(403).json({
// //         success: false,
// //         message: "7 hours active work not completed",
// //         reason: "NO_EARLY_LEAVE_APPROVAL",
// //         remainingSeconds: REQUIRED_WORK_SECONDS - session.workSeconds
// //       });
// //     }

// //     // ✅ Complete session
// //     const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);

// //     session.overtimeSeconds = overtime;
// //     session.endAt = new Date();
// //     session.status = "COMPLETED";

// //     await session.save();

// //     // ✅ Create Attendance Record
// //     const attendanceData = {
// //       employeeId,
// //       date: startOfDay,
// //       inTime: session.startAt.toISOString().slice(11, 16),
// //       outTime: session.endAt.toISOString().slice(11, 16),
// //       totalTime: ((session.workSeconds) / 3600).toFixed(2),
// //       status: isEarlyLeaveApproved ? "auto" : "present",
// //       isPartialLeave: isEarlyLeaveApproved,
// //     };
    

// //     // If early leave approved, mark as partial and update leave record
// //     if (isEarlyLeaveApproved && earlyLeave.earlyLeaveUsed !== true) {
// //       attendanceData.isPartialLeave = true;
// //       attendanceData.status = "auto";
      
// //       // Also mark the early leave as used
// //       earlyLeave.earlyLeaveUsed = true;
// //       await earlyLeave.save();
// //     }

// //     await Attendance.create(attendanceData);

// //     // 🔴 Socket update
// //     io.emit("admin-live-update", {
// //       employeeId,
// //       status: "COMPLETED",
// //       workSeconds: session.workSeconds,
// //       idleSeconds: session.idleSeconds,
// //       endAt: session.endAt,
// //     });

// //     console.log(`✅ [BACKEND] Session ended: ${(session.workSeconds/3600).toFixed(2)}h work, ${(session.idleSeconds/3600).toFixed(2)}h idle`);

// //     return res.json({
// //       success: true,
// //       message: "Session completed successfully",
// //       data: {
// //         workSeconds: session.workSeconds,
// //         idleSeconds: session.idleSeconds,
// //         overtimeSeconds: session.overtimeSeconds,
// //         isEarlyLeave: isEarlyLeaveApproved
// //       }
// //     });
// //   } catch (err) {
// //     console.error("❌ endSession error:", err);
// //     res.status(500).json({
// //       success: false,
// //       message: "Failed to end session",
// //     });
// //   }
// // };



// /* =========================
//    4️⃣ END SESSION (PUNCH OUT)
// ========================= */
// export const endSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();
//     const dateStr = new Date().toISOString().slice(0, 10);

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active session to end",
//       });
//     }

//     // 🔍 Early leave
//     const startOfDay = new Date(today);
//     const endOfDay = new Date(today);
//     endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

//     const earlyLeave = await Leave.findOne({
//       employeeId,
//       isEarlyLeave: true,
//       status: "approved",
//       fromDate: { $gte: startOfDay, $lt: endOfDay },
//     });

//     const isEarlyLeaveApproved = !!earlyLeave;

//     // ⛔ 7 hour rule
//     if (
//       session.workSeconds < REQUIRED_WORK_SECONDS &&
//       !isEarlyLeaveApproved
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "7 hours active work not completed",
//         remainingSeconds: REQUIRED_WORK_SECONDS - session.workSeconds,
//       });
//     }

//     // ✅ Complete WorkSession
//     const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);

//     session.overtimeSeconds = overtime;
//     session.endAt = new Date();
//     session.status = "COMPLETED";
//     await session.save();

//     // ✅ UPDATE Attendance (NOT create)
//     await Attendance.updateOne(
//       { employeeId, date: dateStr },
//       {
//         $set: {
//           punchOutAt: session.endAt,
//           inTime: session.startAt.toISOString().slice(11, 16),
//           outTime: session.endAt.toISOString().slice(11, 16),
//           totalTime: (session.workSeconds / 3600).toFixed(2),
//           status: isEarlyLeaveApproved ? "AUTO" : "PRESENT",
//           isPartialLeave: isEarlyLeaveApproved,
//           workSeconds: session.workSeconds,
//           idleSeconds: session.idleSeconds,
//           overtimeSeconds: overtime,
//         },
//       }
//     );

//     // 🔴 socket
//     // io.emit("admin-live-update", {
//     //   employeeId,
//     //   status: "COMPLETED",
//     //   workSeconds: session.workSeconds,
//     //   idleSeconds: session.idleSeconds,
//     //   endAt: session.endAt,
//     // });


//     // NEW (attendance dashboard expects this)
// io.emit("attendance-checkout", {
//   employeeId,
//   status: "PRESENT",
//   checkOut: session.endAt,
//   workHours: (session.workSeconds / 3600).toFixed(2),
//   overtimeHours: (overtime / 3600).toFixed(2),
// });

// // OLD (legacy admin still listening)
// io.emit("admin-live-update", {
//   employeeId,
//   status: "COMPLETED",
//   endAt: session.endAt,
//   workSeconds: session.workSeconds,
//   idleSeconds: session.idleSeconds,
// });



//     return res.json({
//       success: true,
//       message: "Session completed successfully",
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         overtimeSeconds: overtime,
//         isEarlyLeave: isEarlyLeaveApproved,
//       },
//     });
//   } catch (err) {
//     console.error("❌ endSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to end session",
//     });
//   }
// };


// 777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777

// import WorkSession from "../models/WorkSession.model.js";
// import User from "../models/user.model.js";
// import Attendance from "../models/attendance.model.js";
// import Leave from "../models/leave.model.js";
// import { io } from "../app.js";

// const REQUIRED_WORK_SECONDS = 7 * 3600;

// /* =========================
//    HELPERS
// ========================= */

// // YYYY-MM-DD (SINGLE SOURCE OF TRUTH)
// const todayStr = () => new Date().toISOString().slice(0, 10);

// // Validate seconds input
// const safeSeconds = (value) => {
//   const num = Number(value);
//   if (!num || num < 0) return 0;
//   return Math.floor(num);
// };

// // Late punch logic
// const isLatePunchIn = (time) => {
//   const punch = new Date(time);
//   const limit = new Date(punch);
//   limit.setHours(10, 30, 0, 0);
//   return punch > limit;
// };

// /* =====================================================
//    1️⃣ START SESSION (PUNCH IN)
// ===================================================== */
// export const startSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const date = todayStr();

//     let session = await WorkSession.findOne({ employeeId, date });

//     const user = await User.findById(employeeId).select("name email");
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     // If already running
//     if (session) {
//       if (session.status === "COMPLETED") {
//         return res.status(400).json({
//           success: false,
//           message: "Today's session already completed",
//         });
//       }

//       return res.json({
//         success: true,
//         message: "Session already started",
//         data: session,
//       });
//     }

//     const punchInTime = new Date();
//     const isLate = isLatePunchIn(punchInTime);

//     // ✅ Create WorkSession
//     session = await WorkSession.create({
//       employeeId,
//       date,
//       startAt: punchInTime,
//       status: "WORKING",
//       workSeconds: 0,
//       idleSeconds: 0,
//       overtimeSeconds: 0,
//       lastActiveAt: punchInTime,
//     });

//     // ✅ Create Attendance (ONLY ONCE)
//     const existingAttendance = await Attendance.findOne({
//       employeeId,
//       date,
//     });

//     if (!existingAttendance) {
//       await Attendance.create({
//         employeeId,
//         date,
//         punchInAt: punchInTime,
//         status: "ACTIVE",
//         isLate,
//         workSeconds: 0,
//         idleSeconds: 0,
//         overtimeSeconds: 0,
//       });
//     }

//     // 🔴 Socket
//     io.emit("attendance-checkin", {
//       employeeId,
//       name: user.name,
//       email: user.email,
//       status: "ACTIVE",
//       checkIn: punchInTime,
//       isLate,
//     });

//     return res.json({
//       success: true,
//       message: "Work session started",
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ startSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to start session",
//     });
//   }
// };

// /* =====================================================
//    2️⃣ GET TODAY SESSION
// ===================================================== */
// export const getTodaySession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const date = todayStr();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.json({
//         success: true,
//         started: false,
//       });
//     }

//     const currentState =
//       session.lastIdleAt &&
//       session.lastActiveAt &&
//       session.lastIdleAt > session.lastActiveAt
//         ? "IDLE"
//         : "ACTIVE";

//     return res.json({
//       success: true,
//       started: true,
//       data: {
//         ...session.toObject(),
//         currentState,
//       },
//     });
//   } catch (err) {
//     console.error("❌ getTodaySession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch session",
//     });
//   }
// };

// /* =====================================================
//    3️⃣ UPDATE SESSION (ACTIVE / IDLE)
// ===================================================== */
// export const updateSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { state, seconds } = req.body;
//     const date = todayStr();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active work session",
//       });
//     }

//     const sec = safeSeconds(seconds);
//     if (!sec) return res.json({ success: true });

//     if (state === "ACTIVE") {
//       session.workSeconds += sec;
//       session.lastActiveAt = new Date();
//     } else if (state === "IDLE") {
//       session.idleSeconds += sec;
//       session.lastIdleAt = new Date();
//     }

//     await session.save();

//     return res.json({
//       success: true,
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ updateSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Update failed",
//     });
//   }
// };

// /* =====================================================
//    4️⃣ END SESSION (PUNCH OUT)
// ===================================================== */
// export const endSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const date = todayStr();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active session to end",
//       });
//     }

//     // 🔍 Early leave
//     const startOfDay = new Date(`${date}T00:00:00`);
//     const endOfDay = new Date(`${date}T23:59:59`);

//     const earlyLeave = await Leave.findOne({
//       employeeId,
//       isEarlyLeave: true,
//       status: "approved",
//       fromDate: { $lte: endOfDay },
//       toDate: { $gte: startOfDay },
//     });

//     const isEarlyLeaveApproved = !!earlyLeave;

//     if (
//       session.workSeconds < REQUIRED_WORK_SECONDS &&
//       !isEarlyLeaveApproved
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "7 hours active work not completed",
//         remainingSeconds:
//           REQUIRED_WORK_SECONDS - session.workSeconds,
//       });
//     }

//     // ✅ Complete session
//     const overtime = Math.max(
//       session.workSeconds - REQUIRED_WORK_SECONDS,
//       0
//     );

//     session.overtimeSeconds = overtime;
//     session.endAt = new Date();
//     session.status = "COMPLETED";
//     await session.save();

//     // ✅ UPDATE Attendance
//     await Attendance.updateOne(
//       { employeeId, date },
//       {
//         $set: {
//           punchOutAt: session.endAt,
//           status: isEarlyLeaveApproved ? "AUTO" : "PRESENT",
//           workSeconds: session.workSeconds,
//           idleSeconds: session.idleSeconds,
//           overtimeSeconds: overtime,
//           inTime: session.startAt.toISOString().slice(11, 16),
//           outTime: session.endAt.toISOString().slice(11, 16),
//           totalTime: (session.workSeconds / 3600).toFixed(2),
//           isPartialLeave: isEarlyLeaveApproved,
//         },
//       }
//     );

//     // 🔴 Socket
//     io.emit("attendance-checkout", {
//       employeeId,
//       status: "PRESENT",
//       checkOut: session.endAt,
//       workHours: (session.workSeconds / 3600).toFixed(2),
//       overtimeHours: (overtime / 3600).toFixed(2),
//     });

//     return res.json({
//       success: true,
//       message: "Session completed successfully",
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         overtimeSeconds: overtime,
//         isEarlyLeave: isEarlyLeaveApproved,
//       },
//     });
//   } catch (err) {
//     console.error("❌ endSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to end session",
//     });
//   }
// };



// import WorkSession from "../models/WorkSession.model.js";
// import User from "../models/user.model.js";
// import { io } from "../app.js";
// import Attendance from "../models/attendance.model.js";
// import Leave from "../models/leave.model.js";

// const REQUIRED_WORK_SECONDS = 7 * 3600; // 7 hours

// /* =========================
//    HELPERS
// ========================= */

// // YYYY-MM-DD (timezone safe)
// const getTodayDate = () => {
//   const today = new Date();
//   today.setUTCHours(0, 0, 0, 0);
//   return today;
// };

// // Validate seconds input
// const safeSeconds = (value) => {
//   const num = Number(value);
//   if (!num || num < 0) return 0;
//   return Math.floor(num);
// };

// const isLatePunchIn = (punchInTime) => {
//   const punch = new Date(punchInTime);
//   const lateTime = new Date(punch);
//   lateTime.setHours(10, 30, 0, 0); // 10:30 AM
//   return punch > lateTime;
// };

// // Format time to HH:mm
// const formatTime = (date) => {
//   if (!date) return null;
//   return date.toTimeString().slice(0, 8);
// };

// // Get date string in YYYY-MM-DD format
// const getDateStr = (date = new Date()) => {
//   return date.toISOString().split('T')[0];
// };

// /* =========================
//    1️⃣ START SESSION (PUNCH IN)
// ========================= */
// // export const startSession = async (req, res) => {
// //   try {
// //     const employeeId = req.user.id;
// //     const today = getTodayDate();
// //     const dateStr = getDateStr();

// //     // Check existing session
// //     let session = await WorkSession.findOne({ employeeId, date: today });

// //     // Fetch employee with all necessary fields
// //     const user = await User.findById(employeeId)
// //       .select("name email department designation employeeId profilePicture")
// //       .lean();

// //     if (!user) {
// //       return res.status(404).json({
// //         success: false,
// //         message: "Employee not found",
// //       });
// //     }

// //     // If session already exists
// //     if (session) {
// //       // If already completed, block re-start
// //       if (session.status === "COMPLETED") {
// //         return res.status(400).json({
// //           success: false,
// //           message: "Today's session already completed",
// //         });
// //       }

// //       // Resume existing session
// //       return res.json({
// //         success: true,
// //         message: "Session already started",
// //         data: session,
// //       });
// //     }

// //     const punchInTime = new Date();
// //     const isLate = isLatePunchIn(punchInTime);

// //     // Create new session
// //     session = await WorkSession.create({
// //       employeeId,
// //       date: today,
// //       startAt: punchInTime,
// //       status: "WORKING",
// //       workSeconds: 0,
// //       idleSeconds: 0,
// //       isLate: isLate,
// //       lastActiveAt: punchInTime,
// //     });

// //     // ✅ CREATE ATTENDANCE ON PUNCH IN
// //     const existingAttendance = await Attendance.findOne({
// //       employeeId,
// //       date: dateStr,
// //     });

// //     if (!existingAttendance) {
// //       await Attendance.create({
// //         employeeId,
// //         date: dateStr,
// //         inTime: formatTime(punchInTime),
// //         punchInAt: punchInTime,
// //         status: "ACTIVE",
// //         isLate: isLate,
// //         workSeconds: 0,
// //         idleSeconds: 0,
// //       });
// //     } else {
// //       // Update existing attendance
// //       await Attendance.updateOne(
// //         { employeeId, date: dateStr },
// //         {
// //           $set: {
// //             inTime: formatTime(punchInTime),
// //             punchInAt: punchInTime,
// //             status: "ACTIVE",
// //             isLate: isLate,
// //             updatedAt: new Date(),
// //           }
// //         }
// //       );
// //     }

// //     // 🔥 SOCKET EMIT FOR ATTENDANCE DASHBOARD
// //     // मुख्य ईवेंट जिसे attendanceDashboard सुन रहा है
// //     io.emit("attendance-checkin", {
// //       employeeId,
// //       name: user.name,
// //       email: user.email,
// //       department: user.department || "Not Assigned",
// //       designation: user.designation || "Employee",
// //       profilePicture: user.profilePicture || "",
// //       employeeId: user.employeeId || employeeId,
// //       status: "ACTIVE",
// //       checkIn: punchInTime,
// //       isLate,
// //       lateMinutes: isLate ? Math.floor((punchInTime - new Date(punchInTime).setHours(10, 30, 0, 0)) / 60000) : 0,
// //       workHours: 0,
// //       idleHours: 0,
// //       overtimeHours: 0,
// //       isHalfDay: false,
// //       halfDayType: null
// //     });

// //     // लीगेसी ईवेंट (पुराने सिस्टम के लिए)
// //     io.emit("admin-live-update", {
// //       employeeId,
// //       name: user.name,
// //       status: "ACTIVE",
// //       startAt: punchInTime,
// //       workSeconds: 0,
// //       idleSeconds: 0,
// //       isLate,
// //     });

// //     console.log(`✅ [BACKEND] New session created for ${user.name} at ${punchInTime.toLocaleTimeString()}`);

// //     return res.json({
// //       success: true,
// //       message: "Work session started",
// //       data: session,
// //     });
// //   } catch (err) {
// //     console.error("❌ startSession error:", err);
// //     res.status(500).json({
// //       success: false,
// //       message: "Failed to start session",
// //       error: err.message,
// //     });
// //   }
// // };


// export const startSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     // Check existing session
//     let session = await WorkSession.findOne({ employeeId, date: today });

//     // Fetch employee
//     const user = await User.findById(employeeId).select("name email department");

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "Employee not found",
//       });
//     }

//     // If session already exists
//     if (session) {
//       if (session.status === "COMPLETED") {
//         return res.status(400).json({
//           success: false,
//           message: "Today's session already completed",
//         });
//       }

//       console.log(`✅ [BACKEND] Resuming session with ${session.workSeconds}s`);
//       return res.json({
//         success: true,
//         message: "Session already started",
//         data: session,
//       });
//     }

//     const punchInTime = new Date();
//     const isLate = isLatePunchIn(punchInTime);

//     // Create new session
//     session = await WorkSession.create({
//       employeeId,
//       date: today,
//       startAt: punchInTime,
//       status: "WORKING",
//       workSeconds: 0,
//       idleSeconds: 0,
//       isLate: isLate,
//       lastActiveAt: punchInTime,
//     });

//     const dateStr = punchInTime.toISOString().slice(0, 10);

//     // ✅ CREATE ATTENDANCE ON PUNCH IN
//     const existingAttendance = await Attendance.findOne({
//       employeeId,
//       date: dateStr,
//     });

//     if (!existingAttendance) {
//       await Attendance.create({
//         employeeId,
//         date: dateStr,
//         punchInAt: session.startAt,
//         status: "ACTIVE",
//         isLate: isLate,
//       });
//       console.log(`✅ [ATTENDANCE] Created for ${user.name}`);
//     }

//     // 🔥 EMIT SOCKET EVENT
//     io.emit("attendance-checkin", {
//       employeeId,
//       name: user.name,
//       email: user.email,
//       department: user.department,
//       status: "ACTIVE",
//       checkIn: session.startAt,
//       isLate,
//     });

//     console.log(`✅ [BACKEND] New session created for ${user.name}`);
//     console.log(`🔊 [SOCKET] Emitted attendance-checkin for ${user.name}`);

//     return res.json({
//       success: true,
//       message: "Work session started",
//       data: session,
//     });
//   } catch (err) {
//     console.error("❌ startSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to start session",
//     });
//   }
// };

// /* =========================
//    2️⃣ GET TODAY SESSION
// ========================= */
// export const getTodaySession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();

//     const session = await WorkSession.findOne({ employeeId, date: today });

//     if (!session || session.status === "COMPLETED") {
//       return res.json({
//         success: true,
//         started: false,
//       });
//     }

//     const currentState =
//       session.lastIdleAt &&
//       session.lastActiveAt &&
//       session.lastIdleAt > session.lastActiveAt
//         ? "IDLE"
//         : "ACTIVE";

//     return res.json({
//       success: true,
//       started: true,
//       data: {
//         ...session.toObject(),
//         currentState,
//         workHours: (session.workSeconds / 3600).toFixed(2),
//         idleHours: (session.idleSeconds / 3600).toFixed(2),
//       },
//     });
//   } catch (err) {
//     console.error("❌ getTodaySession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch session",
//       error: err.message,
//     });
//   }
// };

// /* =========================
//    3️⃣ UPDATE SESSION (ACTIVE / IDLE)
// ========================= */
// export const updateSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { state, seconds } = req.body;
//     const today = getTodayDate();
//     const dateStr = getDateStr();

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active work session",
//       });
//     }

//     const sec = safeSeconds(seconds);
//     if (sec === 0) {
//       return res.json({ success: true });
//     }

//     if (state === "ACTIVE") {
//       session.workSeconds += sec;
//       session.lastActiveAt = new Date();
//     } else if (state === "IDLE") {
//       session.idleSeconds += sec;
//       session.lastIdleAt = new Date();
//     }

//     await session.save();

//     // Update attendance record
//     await Attendance.updateOne(
//       { employeeId, date: dateStr },
//       {
//         $set: {
//           workSeconds: session.workSeconds,
//           idleSeconds: session.idleSeconds,
//           totalTime: (session.workSeconds / 3600).toFixed(2),
//           updatedAt: new Date(),
//         }
//       }
//     );

//     const totalSeconds = session.workSeconds + session.idleSeconds;

//     // Get user info for socket
//     const user = await User.findById(employeeId)
//       .select("name email department")
//       .lean();

//     // 🔄 SOCKET EMIT FOR REAL-TIME UPDATES
//     io.emit("attendance-update", {
//       employeeId,
//       name: user?.name || "Employee",
//       type: "work_update",
//       status: "ACTIVE",
//       workHours: (session.workSeconds / 3600).toFixed(2),
//       idleHours: (session.idleSeconds / 3600).toFixed(2),
//       totalHours: (totalSeconds / 3600).toFixed(2),
//       timestamp: new Date(),
//     });

//     return res.json({
//       success: true,
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         workHours: (session.workSeconds / 3600).toFixed(2),
//         idleHours: (session.idleSeconds / 3600).toFixed(2),
//       },
//     });
//   } catch (err) {
//     console.error("❌ updateSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Update failed",
//       error: err.message,
//     });
//   }
// };

// /* =========================
//    4️⃣ END SESSION (PUNCH OUT)
// ========================= */
// // export const endSession = async (req, res) => {
// //   try {
// //     const employeeId = req.user.id;
// //     const today = getTodayDate();
// //     const dateStr = getDateStr();

// //     const session = await WorkSession.findOne({
// //       employeeId,
// //       date: today,
// //       status: "WORKING",
// //     });

// //     if (!session) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "No active session to end",
// //       });
// //     }

// //     // 🔍 Check for early leave approval
// //     const startOfDay = new Date(today);
// //     const endOfDay = new Date(today);
// //     endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

// //     const earlyLeave = await Leave.findOne({
// //       employeeId,
// //       isEarlyLeave: true,
// //       status: "approved",
// //       fromDate: { $gte: startOfDay, $lt: endOfDay },
// //     });

// //     const isEarlyLeaveApproved = !!earlyLeave;

// //     // ⛔ 7 hour rule check
// //     if (session.workSeconds < REQUIRED_WORK_SECONDS && !isEarlyLeaveApproved) {
// //       const remainingSeconds = REQUIRED_WORK_SECONDS - session.workSeconds;
// //       const remainingHours = (remainingSeconds / 3600).toFixed(1);
      
// //       return res.status(403).json({
// //         success: false,
// //         message: `Minimum 7 hours work required. You need ${remainingHours} more hours.`,
// //         remainingSeconds,
// //         remainingHours,
// //       });
// //     }

// //     // ✅ Complete WorkSession
// //     const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);
// //     const punchOutTime = new Date();

// //     session.overtimeSeconds = overtime;
// //     session.endAt = punchOutTime;
// //     session.status = "COMPLETED";
// //     await session.save();

// //     // Calculate if it's a half day
// //     const workHours = session.workSeconds / 3600;
// //     const isHalfDay = workHours < 6;
// //     const halfDayType = workHours < 4 ? "short-leave" : "half-day";

// //     // Fetch user details
// //     const user = await User.findById(employeeId)
// //       .select("name email department designation employeeId profilePicture")
// //       .lean();

// //     // ✅ UPDATE Attendance
// //     await Attendance.updateOne(
// //       { employeeId, date: dateStr },
// //       {
// //         $set: {
// //           punchOutAt: punchOutTime,
// //           outTime: formatTime(punchOutTime),
// //           inTime: formatTime(session.startAt),
// //           totalTime: (session.workSeconds / 3600).toFixed(2),
// //           status: isEarlyLeaveApproved ? "AUTO" : "PRESENT",
// //           isPartialLeave: isEarlyLeaveApproved,
// //           workSeconds: session.workSeconds,
// //           idleSeconds: session.idleSeconds,
// //           overtimeSeconds: overtime,
// //           isHalfDay: isHalfDay,
// //           isLate: session.isLate,
// //           updatedAt: new Date(),
// //         },
// //       },
// //       { upsert: true }
// //     );

// //     // 🔥 SOCKET EMIT FOR ATTENDANCE DASHBOARD
// //     // मुख्य ईवेंट जिसे attendanceDashboard सुन रहा है
// //     io.emit("attendance-checkout", {
// //       employeeId,
// //       name: user?.name || "Employee",
// //       email: user?.email || "",
// //       department: user?.department || "Not Assigned",
// //       designation: user?.designation || "Employee",
// //       profilePicture: user?.profilePicture || "",
// //       employeeId: user?.employeeId || employeeId,
// //       status: isEarlyLeaveApproved ? "AUTO" : "PRESENT",
// //       checkIn: session.startAt,
// //       checkOut: punchOutTime,
// //       workHours: (session.workSeconds / 3600).toFixed(2),
// //       idleHours: (session.idleSeconds / 3600).toFixed(2),
// //       overtimeHours: (overtime / 3600).toFixed(2),
// //       isLate: session.isLate,
// //       lateMinutes: session.isLate ? Math.floor((session.startAt - new Date(session.startAt).setHours(10, 30, 0, 0)) / 60000) : 0,
// //       isHalfDay: isHalfDay,
// //       halfDayType: halfDayType,
// //       isPartialLeave: isEarlyLeaveApproved
// //     });

// //     // लीगेसी ईवेंट (पुराने सिस्टम के लिए)
// //     io.emit("admin-live-update", {
// //       employeeId,
// //       name: user?.name || "Employee",
// //       status: "COMPLETED",
// //       endAt: punchOutTime,
// //       workSeconds: session.workSeconds,
// //       idleSeconds: session.idleSeconds,
// //       overtimeSeconds: overtime,
// //     });

// //     // Update early leave record if approved
// //     if (isEarlyLeaveApproved && earlyLeave.earlyLeaveUsed !== true) {
// //       earlyLeave.earlyLeaveUsed = true;
// //       await earlyLeave.save();
// //     }

// //     console.log(`✅ [BACKEND] Session ended for ${user?.name || employeeId}: ${(session.workSeconds/3600).toFixed(2)}h work, ${(session.idleSeconds/3600).toFixed(2)}h idle`);

// //     return res.json({
// //       success: true,
// //       message: "Session completed successfully",
// //       data: {
// //         workSeconds: session.workSeconds,
// //         idleSeconds: session.idleSeconds,
// //         overtimeSeconds: overtime,
// //         workHours: (session.workSeconds / 3600).toFixed(2),
// //         idleHours: (session.idleSeconds / 3600).toFixed(2),
// //         overtimeHours: (overtime / 3600).toFixed(2),
// //         isEarlyLeave: isEarlyLeaveApproved,
// //         isHalfDay: isHalfDay,
// //         halfDayType: halfDayType
// //       }
// //     });
// //   } catch (err) {
// //     console.error("❌ endSession error:", err);
// //     res.status(500).json({
// //       success: false,
// //       message: "Failed to end session",
// //       error: err.message,
// //     });
// //   }
// // };


// export const endSession = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const today = getTodayDate();
//     const dateStr = new Date().toISOString().slice(0, 10);

//     const session = await WorkSession.findOne({
//       employeeId,
//       date: today,
//       status: "WORKING",
//     });

//     if (!session) {
//       return res.status(400).json({
//         success: false,
//         message: "No active session to end",
//       });
//     }

//     // Fetch employee
//     const user = await User.findById(employeeId).select("name email department");

//     // 🔍 Early leave
//     const startOfDay = new Date(today);
//     const endOfDay = new Date(today);
//     endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

//     const earlyLeave = await Leave.findOne({
//       employeeId,
//       isEarlyLeave: true,
//       status: "approved",
//       fromDate: { $gte: startOfDay, $lt: endOfDay },
//     });

//     const isEarlyLeaveApproved = !!earlyLeave;

//     // ⛔ 7 hour rule
//     if (
//       session.workSeconds < REQUIRED_WORK_SECONDS &&
//       !isEarlyLeaveApproved
//     ) {
//       return res.status(403).json({
//         success: false,
//         message: "7 hours active work not completed",
//         remainingSeconds: REQUIRED_WORK_SECONDS - session.workSeconds,
//       });
//     }

//     // ✅ Complete WorkSession
//     const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);

//     session.overtimeSeconds = overtime;
//     session.endAt = new Date();
//     session.status = "COMPLETED";
//     await session.save();

//     // ✅ UPDATE Attendance
//     await Attendance.updateOne(
//       { employeeId, date: dateStr },
//       {
//         $set: {
//           punchOutAt: session.endAt,
//           inTime: session.startAt.toISOString().slice(11, 16),
//           outTime: session.endAt.toISOString().slice(11, 16),
//           totalTime: (session.workSeconds / 3600).toFixed(2),
//           status: isEarlyLeaveApproved ? "AUTO" : "PRESENT",
//           isPartialLeave: isEarlyLeaveApproved,
//           workSeconds: session.workSeconds,
//           idleSeconds: session.idleSeconds,
//           overtimeSeconds: overtime,
//         },
//       }
//     );

//     // 🔥 EMIT SOCKET EVENT
//     io.emit("attendance-checkout", {
//       employeeId,
//       name: user?.name || "Employee",
//       email: user?.email,
//       department: user?.department,
//       status: "PRESENT",
//       checkOut: session.endAt,
//       workHours: (session.workSeconds / 3600).toFixed(2),
//       overtimeHours: (overtime / 3600).toFixed(2),
//     });

//     console.log(`✅ [BACKEND] Session ended: ${(session.workSeconds/3600).toFixed(2)}h work`);
//     console.log(`🔊 [SOCKET] Emitted attendance-checkout for ${user?.name}`);

//     return res.json({
//       success: true,
//       message: "Session completed successfully",
//       data: {
//         workSeconds: session.workSeconds,
//         idleSeconds: session.idleSeconds,
//         overtimeSeconds: overtime,
//         isEarlyLeave: isEarlyLeaveApproved,
//       },
//     });
//   } catch (err) {
//     console.error("❌ endSession error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to end session",
//     });
//   }
// };
// /* =========================
//    5️⃣ GET SESSION HISTORY
// ========================= */
// export const getSessionHistory = async (req, res) => {
//   try {
//     const employeeId = req.user.id;
//     const { startDate, endDate, limit = 30 } = req.query;

//     let query = { employeeId };
    
//     if (startDate && endDate) {
//       const start = new Date(startDate);
//       start.setUTCHours(0, 0, 0, 0);
      
//       const end = new Date(endDate);
//       end.setUTCHours(23, 59, 59, 999);
      
//       query.date = { $gte: start, $lte: end };
//     }

//     const sessions = await WorkSession.find(query)
//       .sort({ date: -1 })
//       .limit(parseInt(limit))
//       .lean();

//     const formattedSessions = sessions.map(session => ({
//       _id: session._id,
//       date: session.date,
//       startAt: session.startAt,
//       endAt: session.endAt,
//       status: session.status,
//       workSeconds: session.workSeconds,
//       idleSeconds: session.idleSeconds,
//       overtimeSeconds: session.overtimeSeconds,
//       workHours: (session.workSeconds / 3600).toFixed(2),
//       idleHours: (session.idleSeconds / 3600).toFixed(2),
//       overtimeHours: (session.overtimeSeconds / 3600).toFixed(2),
//       isLate: session.isLate,
//     }));

//     return res.json({
//       success: true,
//       data: formattedSessions,
//       count: formattedSessions.length,
//     });
//   } catch (err) {
//     console.error("❌ getSessionHistory error:", err);
//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch session history",
//       error: err.message,
//     });
//   }
// };


// 777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777

import WorkSession from "../models/WorkSession.model.js";
import User from "../models/user.model.js";
import { io } from "../app.js";
import Attendance from "../models/attendance.model.js";
import Leave from "../models/leave.model.js";

const REQUIRED_WORK_SECONDS = 7 * 3600;

/* =========================
   HELPERS
========================= */

// YYYY-MM-DD (timezone safe)
const getTodayDate = () => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
};

// Validate seconds input
const safeSeconds = (value) => {
  const num = Number(value);
  if (!num || num < 0) return 0;
  return Math.floor(num);
};

const isLatePunchIn = (punchInTime) => {
  const punch = new Date(punchInTime);
  const lateTime = new Date(punch);
  lateTime.setHours(10, 30, 0, 0);
  return punch > lateTime;
};

/* =========================
   1️⃣ START SESSION (PUNCH IN)
========================= */
export const startSession = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const today = getTodayDate();

    // Check existing session
    let session = await WorkSession.findOne({ employeeId, date: today });

    // Fetch employee (for admin grid name)
    const user = await User.findById(employeeId).select("name email");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // If session already exists
    if (session) {
      // If already completed, block re-start
      if (session.status === "COMPLETED") {
        return res.status(400).json({
          success: false,
          message: "Today's session already completed",
        });
      }

      // Resume existing session
      console.log(`✅ [BACKEND] Resuming session with ${session.workSeconds}s`);
      return res.json({
        success: true,
        message: "Session already started",
        data: session,
      });
    }

    const punchInTime = new Date();
    const isLate = isLatePunchIn(punchInTime);
    
    // Create new session
    session = await WorkSession.create({
      employeeId,
      date: today,
      startAt: new Date(),
      status: "WORKING",
      workSeconds: 0,
      idleSeconds: 0,
      isLate: isLate,
      lastActiveAt: new Date(),
    });

    const dateStr = new Date().toISOString().slice(0, 10);
    
    // ✅ CREATE ATTENDANCE ON PUNCH IN
    const existingAttendance = await Attendance.findOne({
      employeeId,
      date: dateStr,
    });

    if (!existingAttendance) {
      await Attendance.create({
        employeeId,
        date: dateStr,
        punchInAt: session.startAt,
        status: "ACTIVE",
        isLate: isLate,
      });
    }

    // NEW (attendance dashboard)
    io.emit("attendance-checkin", {
      employeeId,
      name: user.name,
      email: user.email,
      status: "ACTIVE",
      checkIn: session.startAt,
      isLate,
    });

    // OLD (existing admin / legacy screens)
    io.emit("admin-live-update", {
      employeeId,
      status: "ACTIVE",
      startAt: session.startAt,
      workSeconds: 0,
      idleSeconds: 0,
      isLate,
    });

    console.log(`✅ [BACKEND] New session created for ${user.name}`);

    return res.json({
      success: true,
      message: "Work session started",
      data: session,
    });
  } catch (err) {
    console.error("❌ startSession error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to start session",
    });
  }
};

/* =========================
   2️⃣ GET TODAY SESSION
========================= */
export const getTodaySession = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const today = getTodayDate();

    const session = await WorkSession.findOne({ employeeId, date: today });

    if (!session || session.status === "COMPLETED") {
      return res.json({
        success: true,
        started: false,
      });
    }

    const currentState =
      session.lastIdleAt &&
      session.lastActiveAt &&
      session.lastIdleAt > session.lastActiveAt
        ? "IDLE"
        : "ACTIVE";

    console.log(
      `✅ [BACKEND] Found session: ${session.workSeconds}s work, ${session.idleSeconds}s idle | State: ${currentState}`
    );

    return res.json({
      success: true,
      started: true,
      data: {
        ...session.toObject(),
        currentState,
      },
    });
  } catch (err) {
    console.error("❌ getTodaySession error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch session",
    });
  }
};

/* =========================
   3️⃣ UPDATE SESSION (ACTIVE / IDLE)
========================= */
export const updateSession = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { state, seconds } = req.body;
    const today = getTodayDate();

    const session = await WorkSession.findOne({
      employeeId,
      date: today,
      status: "WORKING",
    });

    if (!session) {
      return res.status(400).json({
        success: false,
        message: "No active work session",
      });
    }

    const sec = safeSeconds(seconds);
    if (sec === 0) {
      return res.json({ success: true });
    }

    if (state === "ACTIVE") {
      session.workSeconds += sec;
      session.lastActiveAt = new Date();
    } else if (state === "IDLE") {
      session.idleSeconds += sec;
      session.lastIdleAt = new Date();
    }

    await session.save();

    const totalSeconds = session.workSeconds + session.idleSeconds;

    console.log(`📊 [BACKEND] Updated: ${state} +${sec}s | Total: ${totalSeconds}s (${(totalSeconds/3600).toFixed(2)}h)`);

    // 🔄 ADMIN LIVE UPDATE
    io.emit("admin-live-update", {
      employeeId,
      status: state,
      workSeconds: session.workSeconds,
      idleSeconds: session.idleSeconds,
      totalSeconds: totalSeconds,
    });

    return res.json({
      success: true,
      data: session,
    });
  } catch (err) {
    console.error("❌ updateSession error:", err);
    res.status(500).json({
      success: false,
      message: "Update failed",
    });
  }
};

/* =========================
   4️⃣ END SESSION (PUNCH OUT)
========================= */
export const endSession = async (req, res) => {
  try {
    const employeeId = req.user.id;
    const today = getTodayDate();
    const dateStr = new Date().toISOString().slice(0, 10);

    const session = await WorkSession.findOne({
      employeeId,
      date: today,
      status: "WORKING",
    });

    if (!session) {
      return res.status(400).json({
        success: false,
        message: "No active session to end",
      });
    }

    // 🔍 Early leave
    const startOfDay = new Date(today);
    const endOfDay = new Date(today);
    endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);

    const earlyLeave = await Leave.findOne({
      employeeId,
      isEarlyLeave: true,
      status: "approved",
      fromDate: { $gte: startOfDay, $lt: endOfDay },
    });

    const isEarlyLeaveApproved = !!earlyLeave;

    // ⛔ 7 hour rule
    if (
      session.workSeconds < REQUIRED_WORK_SECONDS &&
      !isEarlyLeaveApproved
    ) {
      return res.status(403).json({
        success: false,
        message: "7 hours active work not completed",
        remainingSeconds: REQUIRED_WORK_SECONDS - session.workSeconds,
      });
    }

    // ✅ Complete WorkSession
    const overtime = Math.max(session.workSeconds - REQUIRED_WORK_SECONDS, 0);

    session.overtimeSeconds = overtime;
    session.endAt = new Date();
    session.status = "COMPLETED";
    await session.save();

    // ✅ UPDATE Attendance (NOT create)
    await Attendance.updateOne(
      { employeeId, date: dateStr },
      {
        $set: {
          punchOutAt: session.endAt,
          inTime: session.startAt.toISOString().slice(11, 16),
          outTime: session.endAt.toISOString().slice(11, 16),
          totalTime: (session.workSeconds / 3600).toFixed(2),
          status: isEarlyLeaveApproved ? "AUTO" : "PRESENT",
          isPartialLeave: isEarlyLeaveApproved,
          workSeconds: session.workSeconds,
          idleSeconds: session.idleSeconds,
          overtimeSeconds: overtime,
        },
      }
    );

    // NEW (attendance dashboard expects this)
    io.emit("attendance-checkout", {
      employeeId,
      status: "PRESENT",
      checkOut: session.endAt,
      workHours: (session.workSeconds / 3600).toFixed(2),
      overtimeHours: (overtime / 3600).toFixed(2),
    });

    // OLD (legacy admin still listening)
    io.emit("admin-live-update", {
      employeeId,
      status: "COMPLETED",
      endAt: session.endAt,
      workSeconds: session.workSeconds,
      idleSeconds: session.idleSeconds,
    });

    return res.json({
      success: true,
      message: "Session completed successfully",
      data: {
        workSeconds: session.workSeconds,
        idleSeconds: session.idleSeconds,
        overtimeSeconds: overtime,
        isEarlyLeave: isEarlyLeaveApproved,
      },
    });
  } catch (err) {
    console.error("❌ endSession error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to end session",
    });
  }
};