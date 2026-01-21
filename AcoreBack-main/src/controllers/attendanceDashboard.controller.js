// // controllers/attendanceDashboard.controller.js
// import WorkSession from "../models/WorkSession.model.js";
// import Attendance from "../models/attendance.model.js";
// import User from "../models/user.model.js";
// import Leave from "../models/leave.model.js";
// import { io } from "../app.js";

// // Helper: Calculate late coming
// const calculateLateStatus = (punchInTime) => {
//   if (!punchInTime) return { isLate: false, lateMinutes: 0 };
  
//   const punchTime = new Date(punchInTime);
//   const scheduledTime = new Date(punchTime);
//   scheduledTime.setHours(9, 30, 0, 0); // 9:30 AM threshold
  
//   if (punchTime > scheduledTime) {
//     const lateMs = punchTime - scheduledTime;
//     const lateMinutes = Math.floor(lateMs / (1000 * 60));
//     return { isLate: true, lateMinutes };
//   }
  
//   return { isLate: false, lateMinutes: 0 };
// };

// // Helper: Calculate half-day
// const calculateHalfDayStatus = (workHours, checkOutTime) => {
//   if (workHours < 4) return { isHalfDay: true, halfDayType: 'short-leave' };
//   if (workHours >= 4 && workHours < 6) return { isHalfDay: true, halfDayType: 'half-day' };
//   return { isHalfDay: false, halfDayType: null };
// };

// // Helper: Calculate productivity score
// const calculateProductivityScore = (workHours, idleHours, isLate, isHalfDay) => {
//   let score = 100;
  
//   // Work hours penalty (8 hours expected)
//   if (workHours < 8) {
//     score -= (8 - workHours) * 5; // 5 points per hour less
//   }
  
//   // Idle time penalty
//   score -= idleHours * 10; // 10 points per idle hour
  
//   // Late coming penalty
//   if (isLate) score -= 15;
  
//   // Half-day penalty
//   if (isHalfDay) score -= 20;
  
//   // Overtime bonus
//   if (workHours > 8) {
//     score += (workHours - 8) * 3; // 3 points per overtime hour
//   }
  
//   return Math.max(Math.min(score, 100), 0);
// };

// // ===========================================
// // 1️⃣ GET DAILY ATTENDANCE (AttendancePage.js ke liye)
// // ===========================================
// export const getDailyAttendance = async (req, res) => {
//   try {
//     const { date } = req.query;
//     const today = date || new Date().toISOString().slice(0, 10);
    
//     // Get all active employees
//     const allEmployees = await User.find({ 
//       isActive: true,
//       role: { $ne: 'admin' }
//     }).select('_id name email department designation employeeId profilePicture');
    
//     // Get today's data
//     const [todaySessions, todayAttendance, todayLeaves] = await Promise.all([
//       WorkSession.find({ date: today }).populate('employeeId', 'name email department'),
//       Attendance.find({
//         date: { 
//           $gte: new Date(today + 'T00:00:00.000Z'),
//           $lt: new Date(today + 'T23:59:59.999Z')
//         }
//       }),
//       Leave.find({
//         status: 'approved',
//         fromDate: { $lte: new Date(today + 'T23:59:59.999Z') },
//         toDate: { $gte: new Date(today + 'T00:00:00.000Z') }
//       })
//     ]);
    
//     // Process each employee
//     const employeesData = allEmployees.map(employee => {
//       // Check leave
//       const isOnLeave = todayLeaves.some(leave => 
//         leave.employeeId.toString() === employee._id.toString()
//       );
      
//       if (isOnLeave) {
//         return {
//           _id: employee._id,
//           employeeId: employee.employeeId,
//           name: employee.name,
//           email: employee.email,
//           department: employee.department,
//           designation: employee.designation,
//           profilePicture: employee.profilePicture,
//           status: 'LEAVE',
//           type: 'leave',
//           checkIn: null,
//           checkOut: null,
//           workHours: 0,
//           idleHours: 0,
//           isLate: false,
//           lateMinutes: 0,
//           isHalfDay: false,
//           halfDayType: null,
//           overtimeHours: 0,
//           productivityScore: 0,
//           lastUpdated: new Date()
//         };
//       }
      
//       // Find attendance record
//       const attendance = todayAttendance.find(a => 
//         a.employeeId.toString() === employee._id.toString()
//       );
      
//       // Find work session
//       const session = todaySessions.find(s => 
//         s.employeeId._id.toString() === employee._id.toString()
//       );
      
//       let status = 'ABSENT';
//       let type = 'absent';
//       let checkIn = null;
//       let checkOut = null;
//       let workHours = 0;
//       let idleHours = 0;
//       let overtimeHours = 0;
      
//       if (session) {
//         // Has active/completed session
//         status = session.status === 'COMPLETED' ? 'PRESENT' : 'ACTIVE';
//         type = session.status === 'COMPLETED' ? 'present' : 'working';
//         checkIn = session.startAt;
//         checkOut = session.endAt;
//         workHours = session.workSeconds / 3600;
//         idleHours = session.idleSeconds / 3600;
//         overtimeHours = session.overtimeSeconds / 3600;
//       } else if (attendance) {
//         // Has attendance record (manual/auto)
//         status = attendance.status.toUpperCase();
//         type = attendance.status;
//         checkIn = attendance.inTime ? new Date(`${today}T${attendance.inTime}`) : null;
//         checkOut = attendance.outTime ? new Date(`${today}T${attendance.outTime}`) : null;
//         workHours = attendance.workHours || 0;
//         idleHours = attendance.idleHours || 0;
//       }
      
//       // Calculate late status
//       const { isLate, lateMinutes } = calculateLateStatus(checkIn);
      
//       // Calculate half-day
//       const { isHalfDay, halfDayType } = calculateHalfDayStatus(workHours, checkOut);
      
//       // Calculate productivity
//       const productivityScore = calculateProductivityScore(
//         workHours, 
//         idleHours, 
//         isLate, 
//         isHalfDay
//       );
      
//       return {
//         _id: employee._id,
//         employeeId: employee.employeeId,
//         name: employee.name,
//         email: employee.email,
//         department: employee.department,
//         designation: employee.designation,
//         profilePicture: employee.profilePicture,
//         status,
//         type,
//         checkIn,
//         checkOut,
//         workHours: workHours.toFixed(2),
//         idleHours: idleHours.toFixed(2),
//         isLate,
//         lateMinutes,
//         isHalfDay,
//         halfDayType,
//         overtimeHours: overtimeHours.toFixed(2),
//         productivityScore: Math.round(productivityScore),
//         lastUpdated: new Date()
//       };
//     });
    
//     // Calculate summary statistics
//     const presentCount = employeesData.filter(e => e.status === 'PRESENT').length;
//     const activeCount = employeesData.filter(e => e.status === 'ACTIVE').length;
//     const absentCount = employeesData.filter(e => e.status === 'ABSENT').length;
//     const leaveCount = employeesData.filter(e => e.status === 'LEAVE').length;
//     const lateCount = employeesData.filter(e => e.isLate).length;
//     const halfDayCount = employeesData.filter(e => e.isHalfDay).length;
    
//     const totalWorkHours = employeesData.reduce((sum, emp) => 
//       sum + parseFloat(emp.workHours), 0
//     );
    
//     const totalOvertime = employeesData.reduce((sum, emp) => 
//       sum + parseFloat(emp.overtimeHours), 0
//     );
    
//     res.json({
//       success: true,
//       data: {
//         date: today,
//         summary: {
//           totalEmployees: allEmployees.length,
//           present: presentCount,
//           active: activeCount,
//           absent: absentCount,
//           leave: leaveCount,
//           late: lateCount,
//           halfDay: halfDayCount,
//           totalWorkHours: totalWorkHours.toFixed(2),
//           averageWorkHours: (totalWorkHours / (presentCount + activeCount)).toFixed(2),
//           totalOvertime: totalOvertime.toFixed(2),
//           attendanceRate: ((presentCount + activeCount) / allEmployees.length * 100).toFixed(1)
//         },
//         employees: employeesData
//       }
//     });
    
//   } catch (error) {
//     console.error('Error in getDailyAttendance:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch daily attendance'
//     });
//   }
// };

// // ===========================================
// // 2️⃣ GET WEEKLY ATTENDANCE TREND
// // ===========================================
// export const getWeeklyAttendanceTrend = async (req, res) => {
//   try {
//     const { startDate, endDate } = req.query;
    
//     // Get date range (last 7 days by default)
//     const end = endDate || new Date().toISOString().slice(0, 10);
//     const start = startDate || new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    
//     // Get all employees count
//     const totalEmployees = await User.countDocuments({ 
//       isActive: true,
//       role: { $ne: 'admin' }
//     });
    
//     // Generate date array
//     const dateArray = [];
//     let currentDate = new Date(start);
//     const endDateObj = new Date(end);
    
//     while (currentDate <= endDateObj) {
//       dateArray.push(new Date(currentDate).toISOString().slice(0, 10));
//       currentDate.setDate(currentDate.getDate() + 1);
//     }
    
//     // Get attendance data for each date
//     const weeklyData = await Promise.all(
//       dateArray.map(async (date) => {
//         const startOfDay = new Date(date + 'T00:00:00.000Z');
//         const endOfDay = new Date(date + 'T23:59:59.999Z');
        
//         // Get present count (from Attendance model)
//         const presentCount = await Attendance.countDocuments({
//           date: { $gte: startOfDay, $lt: endOfDay },
//           status: 'present'
//         });
        
//         // Get late count
//         const lateCount = await Attendance.countDocuments({
//           date: { $gte: startOfDay, $lt: endOfDay },
//           isLate: true
//         });
        
//         // Get half-day count
//         const halfDayCount = await Attendance.countDocuments({
//           date: { $gte: startOfDay, $lt: endOfDay },
//           isHalfDay: true
//         });
        
//         return {
//           date,
//           day: new Date(date).toLocaleDateString('en-IN', { weekday: 'short' }),
//           total: totalEmployees,
//           present: presentCount,
//           late: lateCount,
//           halfDay: halfDayCount,
//           absent: totalEmployees - presentCount,
//           attendanceRate: (presentCount / totalEmployees * 100).toFixed(1)
//         };
//       })
//     );
    
//     res.json({
//       success: true,
//       data: {
//         period: { start, end },
//         summary: weeklyData,
//         totalEmployees
//       }
//     });
    
//   } catch (error) {
//     console.error('Error in getWeeklyAttendanceTrend:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch weekly trend'
//     });
//   }
// };

// // ===========================================
// // 3️⃣ GET MONTHLY ATTENDANCE REPORT
// // ===========================================
// export const getMonthlyAttendanceReport = async (req, res) => {
//   try {
//     const { month, year } = req.query;
//     const currentDate = new Date();
//     const targetMonth = month || currentDate.getMonth() + 1;
//     const targetYear = year || currentDate.getFullYear();
    
//     // Get start and end of month
//     const startDate = new Date(targetYear, targetMonth - 1, 1);
//     const endDate = new Date(targetYear, targetMonth, 0);
    
//     // Get all employees
//     const allEmployees = await User.find({ 
//       isActive: true,
//       role: { $ne: 'admin' }
//     }).select('_id name department employeeId');
    
//     // Get attendance data for the month
//     const monthlyAttendance = await Attendance.find({
//       date: {
//         $gte: startDate,
//         $lte: endDate
//       }
//     });
    
//     // Calculate per employee stats
//     const employeeStats = allEmployees.map(employee => {
//       const employeeAttendance = monthlyAttendance.filter(a => 
//         a.employeeId.toString() === employee._id.toString()
//       );
      
//       const presentDays = employeeAttendance.filter(a => 
//         a.status === 'present' || a.status === 'late'
//       ).length;
      
//       const lateDays = employeeAttendance.filter(a => 
//         a.isLate === true
//       ).length;
      
//       const halfDays = employeeAttendance.filter(a => 
//         a.isHalfDay === true
//       ).length;
      
//       const totalWorkHours = employeeAttendance.reduce((sum, a) => 
//         sum + (a.workHours || 0), 0
//       );
      
//       const totalOvertime = employeeAttendance.reduce((sum, a) => 
//         sum + (a.overtimeHours || 0), 0
//       );
      
//       // Calculate attendance percentage
//       const workingDays = 22; // Assuming 22 working days in month
//       const attendancePercentage = (presentDays / workingDays * 100).toFixed(1);
      
//       return {
//         employeeId: employee.employeeId,
//         name: employee.name,
//         department: employee.department,
//         presentDays,
//         lateDays,
//         halfDays,
//         absentDays: workingDays - presentDays,
//         totalWorkHours: totalWorkHours.toFixed(1),
//         totalOvertime: totalOvertime.toFixed(1),
//         averageWorkHours: (totalWorkHours / presentDays || 0).toFixed(1),
//         attendancePercentage,
//         rating: attendancePercentage >= 95 ? 'Excellent' :
//                 attendancePercentage >= 85 ? 'Good' :
//                 attendancePercentage >= 75 ? 'Average' : 'Poor'
//       };
//     });
    
//     // Calculate department-wise stats
//     const departmentStats = {};
//     allEmployees.forEach(emp => {
//       if (!departmentStats[emp.department]) {
//         departmentStats[emp.department] = {
//           total: 0,
//           present: 0,
//           late: 0,
//           averageHours: 0
//         };
//       }
//     });
    
//     monthlyAttendance.forEach(att => {
//       const emp = allEmployees.find(e => e._id.toString() === att.employeeId.toString());
//       if (emp && departmentStats[emp.department]) {
//         departmentStats[emp.department].total++;
//         if (att.status === 'present') departmentStats[emp.department].present++;
//         if (att.isLate) departmentStats[emp.department].late++;
//         departmentStats[emp.department].averageHours += att.workHours || 0;
//       }
//     });
    
//     // Format department stats
//     const departmentWise = Object.keys(departmentStats).map(dept => ({
//       department: dept,
//       ...departmentStats[dept],
//       attendanceRate: (departmentStats[dept].present / departmentStats[dept].total * 100).toFixed(1),
//       averageHours: (departmentStats[dept].averageHours / departmentStats[dept].total).toFixed(1)
//     }));
    
//     res.json({
//       success: true,
//       data: {
//         month: targetMonth,
//         year: targetYear,
//         workingDays: 22,
//         totalEmployees: allEmployees.length,
//         employeeStats,
//         departmentWise,
//         summary: {
//           totalPresent: employeeStats.reduce((sum, emp) => sum + emp.presentDays, 0),
//           totalLate: employeeStats.reduce((sum, emp) => sum + emp.lateDays, 0),
//           totalHalfDay: employeeStats.reduce((sum, emp) => sum + emp.halfDays, 0),
//           averageAttendance: (employeeStats.reduce((sum, emp) => sum + parseFloat(emp.attendancePercentage), 0) / allEmployees.length).toFixed(1)
//         }
//       }
//     });
    
//   } catch (error) {
//     console.error('Error in getMonthlyAttendanceReport:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch monthly report'
//     });
//   }
// };

// // ===========================================
// // 4️⃣ MANAGE ATTENDANCE (Mark Present/Absent/Late)
// // ===========================================
// export const markAttendance = async (req, res) => {
//   try {
//     const { employeeId, date, status, remarks } = req.body;
//     const adminId = req.user.id;
    
//     // Get employee details
//     const employee = await User.findById(employeeId);
//     if (!employee) {
//       return res.status(404).json({
//         success: false,
//         message: 'Employee not found'
//       });
//     }
    
//     const targetDate = date || new Date().toISOString().slice(0, 10);
//     const startOfDay = new Date(targetDate + 'T00:00:00.000Z');
//     const endOfDay = new Date(targetDate + 'T23:59:59.999Z');
    
//     // Check if attendance already exists
//     let attendance = await Attendance.findOne({
//       employeeId,
//       date: { $gte: startOfDay, $lt: endOfDay }
//     });
    
//     if (!attendance) {
//       // Create new attendance record
//       attendance = new Attendance({
//         employeeId,
//         employeeName: employee.name,
//         employeeCode: employee.employeeId,
//         date: startOfDay,
//         inTime: status === 'present' ? '09:00' : null,
//         outTime: status === 'present' ? '18:00' : null,
//         status,
//         isManual: true,
//         markedBy: adminId,
//         remarks,
//         workHours: status === 'present' ? 8 : 0,
//         isLate: status === 'late',
//         isHalfDay: status === 'half-day'
//       });
//     } else {
//       // Update existing record
//       attendance.status = status;
//       attendance.isManual = true;
//       attendance.markedBy = adminId;
//       attendance.remarks = remarks;
//       attendance.isLate = status === 'late';
//       attendance.isHalfDay = status === 'half-day';
//     }
    
//     await attendance.save();
    
//     // Send real-time update
//     io.emit('attendance-manual-update', {
//       employeeId,
//       employeeCode: employee.employeeId,
//       name: employee.name,
//       department: employee.department,
//       status: status.toUpperCase(),
//       markedBy: adminId,
//       timestamp: new Date()
//     });
    
//     res.json({
//       success: true,
//       message: `Attendance marked as ${status}`,
//       data: attendance
//     });
    
//   } catch (error) {
//     console.error('Error in markAttendance:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to mark attendance'
//     });
//   }
// };



import WorkSession from "../models/WorkSession.model.js";
import Attendance from "../models/attendance.model.js";
import User from "../models/user.model.js";
import Leave from "../models/leave.model.js";

/* =========================
   HELPERS
========================= */

// YYYY-MM-DD → Date (UTC safe)
const getDayRange = (dateStr) => {
  const start = new Date(dateStr);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return { start, end };
};

const todayStr = () =>
  new Date().toISOString().slice(0, 10);

// Late / Half-day rules
const isLateComing = (checkIn) => {
  if (!checkIn) return { isLate: false, lateMinutes: 0 };

  const punch = new Date(checkIn);
  const threshold = new Date(punch);
  threshold.setHours(10, 30, 0, 0);

  if (punch > threshold) {
    const mins = Math.floor((punch - threshold) / 60000);
    return { isLate: true, lateMinutes: mins };
  }
  return { isLate: false, lateMinutes: 0 };
};

const isHalfDay = (workHours) => {
  if (workHours < 4) return { isHalfDay: true, type: "short-leave" };
  if (workHours < 6) return { isHalfDay: true, type: "half-day" };
  return { isHalfDay: false, type: null };
};

/* =====================================================
   1️⃣ GET DAILY ATTENDANCE (ADMIN DASHBOARD – MAIN API)
===================================================== */
export const getDailyAttendance = async (req, res) => {
  try {
    const date = req.query.date || todayStr();
    const isToday = date === todayStr();
    const { start, end } = getDayRange(date);

    // All employees
    const employees = await User.find({
      isActive: true,
      role: { $ne: "admin" },
    }).select("_id name email department designation employeeId profilePicture");

    // Leaves for the day
    const leaves = await Leave.find({
      status: "approved",
      fromDate: { $lte: end },
      toDate: { $gte: start },
    });

    let sessions = [];
    let attendanceRecords = [];

    if (isToday) {
      sessions = await WorkSession.find({ date: start })
        .populate("employeeId", "name email department");
    } else {
      attendanceRecords = await Attendance.find({ date });
    }

    const employeesData = employees.map((emp) => {
      const onLeave = leaves.some(
        (l) => l.employeeId.toString() === emp._id.toString()
      );

      if (onLeave) {
        return {
          _id: emp._id,
          employeeId: emp.employeeId,
          name: emp.name,
          department: emp.department,
          designation: emp.designation,
          profilePicture: emp.profilePicture,
          status: "LEAVE",
          checkIn: null,
          checkOut: null,
          workHours: 0,
          idleHours: 0,
          overtimeHours: 0,
          isLate: false,
          isHalfDay: false,
        };
      }

      // ================= TODAY → WorkSession =================
      if (isToday) {
        const session = sessions.find(
          (s) => s.employeeId._id.toString() === emp._id.toString()
        );

        if (!session) {
          return {
            ...emp.toObject(),
            status: "ABSENT",
            checkIn: null,
            checkOut: null,
            workHours: 0,
            idleHours: 0,
            overtimeHours: 0,
            isLate: false,
            isHalfDay: false,
          };
        }

        const workHours = session.workSeconds / 3600;
        const idleHours = session.idleSeconds / 3600;
        const overtimeHours = (session.overtimeSeconds || 0) / 3600;

        const { isLate, lateMinutes } = isLateComing(session.startAt);
        const half = isHalfDay(workHours);

        return {
          _id: emp._id,
          employeeId: emp.employeeId,
          name: emp.name,
          department: emp.department,
          designation: emp.designation,
          profilePicture: emp.profilePicture,
          status:
            session.status === "COMPLETED" ? "PRESENT" : "ACTIVE",
          checkIn: session.startAt,
          checkOut: session.endAt,
          workHours: workHours.toFixed(2),
          idleHours: idleHours.toFixed(2),
          overtimeHours: overtimeHours.toFixed(2),
          isLate,
          lateMinutes,
          isHalfDay: half.isHalfDay,
          halfDayType: half.type,
        };
      }

      // ================= PAST → Attendance =================
      const att = attendanceRecords.find(
        (a) => a.employeeId.toString() === emp._id.toString()
      );

      if (!att) {
        return {
          ...emp.toObject(),
          status: "ABSENT",
          checkIn: null,
          checkOut: null,
          workHours: 0,
          idleHours: 0,
          overtimeHours: 0,
          isLate: false,
          isHalfDay: false,
        };
      }

      const workHours = Number(att.totalTime || 0);
      const { isLate, lateMinutes } = isLateComing(
        att.inTime ? new Date(`${date}T${att.inTime}`) : null
      );
      const half = isHalfDay(workHours);

      return {
        ...emp.toObject(),
        status: att.status.toUpperCase(),
        checkIn: att.inTime ? new Date(`${date}T${att.inTime}`) : null,
        checkOut: att.outTime ? new Date(`${date}T${att.outTime}`) : null,
        workHours: workHours.toFixed(2),
        idleHours: 0,
        overtimeHours: 0,
        isLate,
        lateMinutes,
        isHalfDay: half.isHalfDay,
        halfDayType: half.type,
      };
    });

    // SUMMARY
    const summary = {
      totalEmployees: employeesData.length,
      present: employeesData.filter((e) => e.status === "PRESENT").length,
      active: employeesData.filter((e) => e.status === "ACTIVE").length,
      absent: employeesData.filter((e) => e.status === "ABSENT").length,
      leave: employeesData.filter((e) => e.status === "LEAVE").length,
      late: employeesData.filter((e) => e.isLate).length,
      halfDay: employeesData.filter((e) => e.isHalfDay).length,
    };

    return res.json({
      success: true,
      data: {
        date,
        summary,
        employees: employeesData,
      },
    });
  } catch (err) {
    console.error("❌ getDailyAttendance error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance",
    });
  }
};

// Weekly Trend
export const getWeeklyTrend = async (req, res) => {
  try {
    const { start, end } = req.query;
    // Implementation for weekly trend
    res.json({ success: true, data: [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Monthly Report
export const getMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    // Implementation for monthly report
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin Mark Attendance
export const adminMarkAttendance = async (req, res) => {
  try {
    const { employeeId, date, status, remarks } = req.body;
    // Implementation for marking attendance
    res.json({ success: true, message: "Attendance marked successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};