// AcoreBack-main/src/controllers/adminAttendanceController.js - COMPLETE VERSION
import Attendance from "../models/attendance.model.js";
import User from "../models/user.model.js";
import moment from "moment-timezone";

// ✅ GET LIVE ATTENDANCE
export const getLiveAttendance = async (req, res) => {
  try {
    const today = moment().tz("Asia/Kolkata").format("YYYY-MM-DD");
    
    const liveAttendance = await Attendance.find({
      date: today,
      outTime: { $exists: false }
    }).sort({ inTime: -1 });

    const enrichedData = await Promise.all(
      liveAttendance.map(async (attendance) => {
        const user = await User.findOne({ employeeId: attendance.employeeId });
        return {
          _id: attendance._id,
          employeeId: attendance.employeeId,
          name: user?.name || 'Unknown',
          email: user?.email || 'N/A',
          department: user?.department || 'N/A',
          date: attendance.date,
          inTime: attendance.inTime,
          totalActiveSeconds: attendance.totalActiveSeconds || 0,
          idleSeconds: attendance.idleSeconds || 0,
          sessionStatus: attendance.sessionStatus || 'RUNNING',
          isWithinOfficeRadius: attendance.isWithinOfficeRadius || true,
          totalTime: attendance.totalTime || '0h 0m'
        };
      })
    );

    res.json({
      status: true,
      data: enrichedData,
      count: enrichedData.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ GET TODAY SUMMARY
export const getTodaySummary = async (req, res) => {
  try {
    const today = moment().tz("Asia/Kolkata").format("YYYY-MM-DD");
    
    const totalEmployees = await User.countDocuments({ isActive: true });
    const present = await Attendance.countDocuments({ 
      date: today,
      status: 'present'
    });
    const absent = totalEmployees - present;
    
    // Calculate from leave system (simplified)
    const leave = await Leave.countDocuments({
      fromDate: { $lte: today },
      toDate: { $gte: today },
      status: 'approved'
    });
    
    const halfDay = await Attendance.countDocuments({ 
      date: today,
      status: 'half-day'
    });
    
    const late = await Attendance.countDocuments({ 
      date: today,
      isLate: true
    });

    res.json({
      status: true,
      data: {
        present,
        absent,
        leave: leave || 0,
        halfDay: halfDay || 0,
        late: late || 0,
        totalEmployees
      }
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ GET COMPLETED SESSIONS
export const getCompletedSessions = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const today = moment().tz("Asia/Kolkata").format("YYYY-MM-DD");
    
    const completed = await Attendance.find({
      date: today,
      outTime: { $exists: true }
    })
    .sort({ outTime: -1 })
    .limit(limit);

    const enrichedData = await Promise.all(
      completed.map(async (attendance) => {
        const user = await User.findOne({ employeeId: attendance.employeeId });
        return {
          _id: attendance._id,
          employeeId: attendance.employeeId,
          name: user?.name || 'Unknown',
          department: user?.department || 'N/A',
          date: attendance.date,
          inTime: attendance.inTime,
          outTime: attendance.outTime,
          totalTime: attendance.totalTime || '0h 0m',
          totalActiveSeconds: attendance.totalActiveSeconds || 0,
          sessionStatus: 'COMPLETED'
        };
      })
    );

    res.json({
      status: true,
      data: enrichedData,
      count: enrichedData.length
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// ✅ GET ATTENDANCE ANALYTICS
export const getAttendanceAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = {};
    if (startDate && endDate) {
      query.date = {
        $gte: startDate,
        $lte: endDate
      };
    } else {
      // Default to last 30 days
      const thirtyDaysAgo = moment().subtract(30, 'days').format('YYYY-MM-DD');
      query.date = { $gte: thirtyDaysAgo };
    }

    const summaries = await Attendance.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$date",
          present: { $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] } },
          halfDay: { $sum: { $cond: [{ $eq: ["$status", "half-day"] }, 1, 0] } },
          totalHours: { $sum: "$totalActiveSeconds" }
        }
      },
      { $sort: { _id: -1 } },
      { $limit: 30 }
    ]);

    res.json({
      status: true,
      data: summaries
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};




// AcoreBack-main/src/controllers/adminAttendanceController.js में


/* =========================
   GET ATTENDANCE LIST FOR SPECIFIC DATE
   (ये नया function है)
========================= */
export const getAttendanceListForDate = async (req, res) => {
  try {
    const { date } = req.params;
    console.log(`📅 Fetching attendance list for date: ${date}`);

    // 1. Get ALL employees
    const allEmployees = await User.find({ 
      role: 'employee',
      isActive: true 
    }).select('_id name email department employeeId');
    
    console.log(`👥 Total employees: ${allEmployees.length}`);

    // 2. Get attendance records for this date
    const attendanceRecords = await Attendance.find({
      date: date
    });

    console.log(`📊 Attendance records found: ${attendanceRecords.length}`);

    // 3. Get active work sessions for today
    const today = moment().tz("Asia/Kolkata").format("YYYY-MM-DD");
    let activeSessions = [];

    if (date === today) {
      // Get sessions where outTime doesn't exist (still working)
      activeSessions = await Attendance.find({
        date: today,
        outTime: { $exists: false }
      });
      
      console.log(`⚡ Active sessions: ${activeSessions.length}`);
    }

    // 4. Combine all data
    const attendanceList = allEmployees.map(employee => {
      // Find attendance record by employeeId
      const attendance = attendanceRecords.find(
        record => record.employeeId === employee.employeeId
      );

      // Find active session (only for today)
      const activeSession = date === today ? 
        activeSessions.find(
          session => session.employeeId === employee.employeeId
        ) : null;

      // Determine status
      let status = 'Absent';
      let checkIn = null;
      let checkOut = null;
      let workHours = 0;
      let isActive = false;

      if (attendance) {
        status = attendance.status || 'Present';
        checkIn = attendance.inTime;
        checkOut = attendance.outTime;
        
        // Calculate work hours
        if (attendance.totalActiveSeconds) {
          workHours = attendance.totalActiveSeconds / 3600;
        }
      } else if (activeSession) {
        status = 'Present (Active)';
        checkIn = activeSession.inTime;
        workHours = activeSession.totalActiveSeconds ? 
          activeSession.totalActiveSeconds / 3600 : 0;
        isActive = true;
      }

      return {
        employeeId: employee.employeeId,
        name: employee.name,
        email: employee.email,
        department: employee.department || 'Not Assigned',
        checkIn,
        checkOut,
        workHours: parseFloat(workHours.toFixed(2)),
        status,
        isActive,
        hasPunchedIn: !!(attendance || activeSession)
      };
    });

    // Calculate summary
    const presentCount = attendanceList.filter(e => 
      e.status.includes('Present') || e.status === 'Half-day'
    ).length;
    
    const absentCount = attendanceList.filter(e => 
      e.status === 'Absent'
    ).length;

    console.log(`✅ Present: ${presentCount}, Absent: ${absentCount}`);

    res.json({
      success: true,
      attendanceList,
      summary: {
        totalEmployees: allEmployees.length,
        present: presentCount,
        absent: absentCount,
        attendancePercentage: allEmployees.length > 0 ? 
          Math.round((presentCount / allEmployees.length) * 100) : 0
      },
      date
    });

  } catch (error) {
    console.error('❌ Error in getAttendanceListForDate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch attendance list',
      error: error.message
    });
  }
};