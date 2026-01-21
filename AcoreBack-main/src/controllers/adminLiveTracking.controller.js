// import WorkSession from "../models/WorkSession.model.js";

// /*
// |--------------------------------------------------------------------------
// | Admin Live Tracking Controller
// |--------------------------------------------------------------------------
// | Purpose:
// | - Admin dashboard ke liye live employee grid
// | - Page reload par current day ka data
// | - Socket sirf real-time updates ke liye
// |--------------------------------------------------------------------------
// */

// export const getAdminLiveTracking = async (req, res) => {
//   try {
//     const today = new Date().toISOString().slice(0, 10);

//     const sessions = await WorkSession.find({ date: today })
//       .populate("employeeId", "name email");

//     const result = sessions.map(s => ({
//       employeeId: s.employeeId._id,
//       name: s.employeeId.name,
//       email: s.employeeId.email,
//       status: s.status === "WORKING" ? "ACTIVE" : "COMPLETED",
//       workSeconds: s.workSeconds,
//       idleSeconds: s.idleSeconds,
//       startAt: s.startAt,
//       endAt: s.endAt,
//     }));

//     return res.json({
//       success: true,
//       data: result,
//     });
//   } catch (error) {
//     console.error("❌ admin live tracking error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to load live tracking data",
//     });
//   }
// };






// %%%%%%%%%%%%%%



import WorkSession from "../models/WorkSession.model.js";

/*
|--------------------------------------------------------------------------
| Admin Live Tracking Controller
|--------------------------------------------------------------------------
| Purpose:
| - Admin dashboard ke liye live employee grid
| - Page reload par current day ka data
| - Socket sirf real-time updates ke liye
|--------------------------------------------------------------------------
*/

export const getAdminLiveTracking = async (req, res) => {
  try {
    // ✅ FIXED: Use UTC date to match backend session dates
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const sessions = await WorkSession.find({ date: today })
      .populate("employeeId", "name email");

    // ✅ FIXED: Calculate total time and format properly
    const result = sessions.map(s => {
      const totalWorkSeconds = s.workSeconds || 0;
      const totalIdleSeconds = s.idleSeconds || 0;
      const totalSeconds = totalWorkSeconds + totalIdleSeconds;

      return {
        employeeId: s.employeeId._id,
        name: s.employeeId.name,
        email: s.employeeId.email,
        status: s.status === "WORKING" ? "ACTIVE" : "COMPLETED",
        workSeconds: totalWorkSeconds,
        idleSeconds: totalIdleSeconds,
        totalSeconds: totalSeconds, // ✅ NEW: Total time
        startAt: s.startAt,
        endAt: s.endAt,
        // ✅ NEW: Add formatted times for easier display
        workHours: (totalWorkSeconds / 3600).toFixed(2),
        idleHours: (totalIdleSeconds / 3600).toFixed(2),
        totalHours: (totalSeconds / 3600).toFixed(2),
      };
    });

    console.log("✅ [ADMIN] Live tracking data:", result.length, "employees");

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("❌ admin live tracking error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load live tracking data",
    });
  }
};