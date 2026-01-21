import Attendance from "../models/attendance.model.js";
import User from "../models/user.model.js";
import WorkSession from "../models/WorkSession.model.js";
import mongoose from "mongoose";

/* =========================
   ATTENDANCE ANALYTICS CONTROLLER
========================= */

// Helper: Calculate performance score
const calculatePerformanceScore = (attendanceData) => {
  let score = 100; // Base score
  
  // Penalties
  const leavePenalty = attendanceData.leaveDays * 15;
  const latePenalty = attendanceData.lateDays * 10;
  const halfDayPenalty = attendanceData.halfDays * 8;
  
  // Bonuses
  const overtimeBonus = attendanceData.overtimeHours * 2;
  const earlyBonus = attendanceData.earlyDays * 3;
  const perfectDayBonus = attendanceData.perfectDays * 5;
  
  score = score - leavePenalty - latePenalty - halfDayPenalty;
  score = score + overtimeBonus + earlyBonus + perfectDayBonus;
  
  // Ensure score is between 0-100
  return Math.max(0, Math.min(100, Math.round(score)));
};

/* =========================
   1️⃣ GET TOP PERFORMERS FOR MONTH
========================= */
export const getTopPerformers = async (req, res) => {
  try {
    const { month, year } = req.query;
    
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    // Get all attendance for the month
    const allAttendance = await Attendance.find({
      date: { $gte: startDate, $lte: endDate }
    }).populate('employeeId', 'name email department role profilePhoto');
    
    // Group by employee and calculate stats
    const employeeStats = {};
    
    allAttendance.forEach(record => {
      const empId = record.employeeId._id.toString();
      
      if (!employeeStats[empId]) {
        employeeStats[empId] = {
          employee: record.employeeId,
          totalDays: 0,
          presentDays: 0,
          lateDays: 0,
          leaveDays: 0,
          halfDays: 0,
          overtimeHours: 0,
          earlyDays: 0,
          perfectDays: 0,
          totalWorkHours: 0
        };
      }
      
      // Update counters
      employeeStats[empId].totalDays++;
      
      if (record.status === 'Present') {
        employeeStats[empId].presentDays++;
        
        // Check if late
        if (record.isLate) {
          employeeStats[empId].lateDays++;
        }
        
        // Check if half day
        if (record.isHalfDay) {
          employeeStats[empId].halfDays++;
        }
        
        // Check if perfect day (on time, full day)
        if (!record.isLate && !record.isHalfDay && record.workHours >= 7) {
          employeeStats[empId].perfectDays++;
        }
        
        // Check early punch-in (before 9:30 AM)
        if (record.checkIn && record.checkIn.getHours() < 9) {
          employeeStats[empId].earlyDays++;
        }
      } else if (record.status === 'Leave') {
        employeeStats[empId].leaveDays++;
      }
      
      employeeStats[empId].overtimeHours += (record.overtimeHours || 0);
      employeeStats[empId].totalWorkHours += (record.workHours || 0);
    });
    
    // Calculate scores and filter eligible employees
    const eligibleEmployees = Object.values(employeeStats)
      .map(data => ({
        ...data,
        attendancePercentage: data.totalDays > 0 ? 
          Math.round((data.presentDays / data.totalDays) * 100) : 0,
        score: calculatePerformanceScore(data),
        isEligible: data.lateDays === 0 && data.leaveDays === 0
      }))
      .filter(emp => emp.isEligible) // Only employees with zero leaves and zero late
      .sort((a, b) => b.score - a.score); // Sort by score descending
    
    // Get top 10 performers
    const topPerformers = eligibleEmployees.slice(0, 10);
    
    res.json({
      success: true,
      topPerformers,
      totalEligible: eligibleEmployees.length,
      month: parseInt(month),
      year: parseInt(year)
    });
    
  } catch (error) {
    console.error('Error getting top performers:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch top performers' 
    });
  }
};

/* =========================
   2️⃣ GET EMPLOYEE OF THE MONTH
========================= */
export const getEmployeeOfMonth = async (req, res) => {
  try {
    const { month, year } = req.query;
    
    // First get top performers
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const allAttendance = await Attendance.find({
      date: { $gte: startDate, $lte: endDate }
    }).populate('employeeId', 'name email department role profilePhoto');
    
    const employeeStats = {};
    
    allAttendance.forEach(record => {
      const empId = record.employeeId._id.toString();
      
      if (!employeeStats[empId]) {
        employeeStats[empId] = {
          employee: record.employeeId,
          totalDays: 0,
          presentDays: 0,
          lateDays: 0,
          leaveDays: 0,
          halfDays: 0,
          overtimeHours: 0,
          earlyDays: 0,
          perfectDays: 0
        };
      }
      
      employeeStats[empId].totalDays++;
      
      if (record.status === 'Present') {
        employeeStats[empId].presentDays++;
        if (record.isLate) employeeStats[empId].lateDays++;
        if (record.isHalfDay) employeeStats[empId].halfDays++;
        if (!record.isLate && !record.isHalfDay && record.workHours >= 7) {
          employeeStats[empId].perfectDays++;
        }
        if (record.checkIn && record.checkIn.getHours() < 9) {
          employeeStats[empId].earlyDays++;
        }
      } else if (record.status === 'Leave') {
        employeeStats[empId].leaveDays++;
      }
      
      employeeStats[empId].overtimeHours += (record.overtimeHours || 0);
    });
    
    // Filter only eligible employees (zero leaves & zero late)
    const eligibleEmployees = Object.values(employeeStats)
      .filter(emp => emp.lateDays === 0 && emp.leaveDays === 0)
      .map(emp => ({
        ...emp,
        score: calculatePerformanceScore(emp)
      }))
      .sort((a, b) => b.score - a.score);
    
    const employeeOfMonth = eligibleEmployees.length > 0 ? eligibleEmployees[0] : null;
    
    res.json({
      success: true,
      employeeOfMonth,
      hasWinner: !!employeeOfMonth,
      month: parseInt(month),
      year: parseInt(year),
      totalEligible: eligibleEmployees.length
    });
    
  } catch (error) {
    console.error('Error getting employee of month:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch employee of month' 
    });
  }
};

/* =========================
   3️⃣ GET ATTENDANCE ANALYTICS
========================= */
export const getAttendanceAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Get attendance data for the period
    const attendanceData = await Attendance.find({
      date: { $gte: start, $lte: end }
    });
    
    // Calculate analytics
    const totalDays = attendanceData.length;
    const presentCount = attendanceData.filter(a => a.status === 'Present').length;
    const absentCount = attendanceData.filter(a => a.status === 'Absent').length;
    const leaveCount = attendanceData.filter(a => a.status === 'Leave').length;
    const lateCount = attendanceData.filter(a => a.isLate).length;
    const halfDayCount = attendanceData.filter(a => a.isHalfDay).length;
    
    const totalWorkHours = attendanceData.reduce((sum, a) => sum + (a.workHours || 0), 0);
    const totalOvertime = attendanceData.reduce((sum, a) => sum + (a.overtimeHours || 0), 0);
    
    const avgWorkHours = totalDays > 0 ? (totalWorkHours / attendanceData.length).toFixed(2) : 0;
    const attendanceRate = totalDays > 0 ? ((presentCount / totalDays) * 100).toFixed(2) : 0;
    
    res.json({
      success: true,
      analytics: {
        totalDays,
        presentCount,
        absentCount,
        leaveCount,
        lateCount,
        halfDayCount,
        totalWorkHours,
        totalOvertime,
        avgWorkHours,
        attendanceRate,
        period: { startDate: start.toISOString().split('T')[0], endDate: end.toISOString().split('T')[0] }
      }
    });
    
  } catch (error) {
    console.error('Error getting attendance analytics:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch analytics' 
    });
  }
};

/* =========================
   4️⃣ GET EMPLOYEE ATTENDANCE HISTORY
========================= */
export const getEmployeeAttendanceHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { startDate, endDate } = req.query;
    
    let query = { employeeId };
    
    if (startDate && endDate) {
      query.date = { 
        $gte: new Date(startDate), 
        $lte: new Date(endDate) 
      };
    }
    
    const attendanceHistory = await Attendance.find(query)
      .sort({ date: -1 })
      .limit(100); // Limit to last 100 records
    
    // Calculate summary
    const summary = {
      totalRecords: attendanceHistory.length,
      presentCount: attendanceHistory.filter(a => a.status === 'Present').length,
      absentCount: attendanceHistory.filter(a => a.status === 'Absent').length,
      leaveCount: attendanceHistory.filter(a => a.status === 'Leave').length,
      totalWorkHours: attendanceHistory.reduce((sum, a) => sum + (a.workHours || 0), 0),
      totalOvertime: attendanceHistory.reduce((sum, a) => sum + (a.overtimeHours || 0), 0),
      lateCount: attendanceHistory.filter(a => a.isLate).length,
      halfDayCount: attendanceHistory.filter(a => a.isHalfDay).length
    };
    
    res.json({
      success: true,
      history: attendanceHistory,
      summary,
      employeeId
    });
    
  } catch (error) {
    console.error('Error getting employee attendance history:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch attendance history' 
    });
  }
};