// import mongoose from "mongoose";

// const attendanceSchema = new mongoose.Schema(
//   {
//     employeeId: {
//       type: String,
//       require: true,
//     },
//     date: {
//       type: Date,
//       require: true,
//     },
//    inTime: { type: String, required: true },

//     outTime: {
//       type: String,
//     },
//     status: {
//       type: String,
//       enum: ["present", "absent", "leave","auto"],
//       default: "present",
//     },
//     totalTime: {
//       type: String,
//     },
// location:{
//   lat:String,
//   lng:String
// },
// punchSource:String,
//     isPartialLeave: {
//         type: Boolean,
//         default: false,
//     },
//     partialLeaveType: {
//         type: String,
//         enum: ['half-day-am', 'half-day-pm', 'short-leave', null],
//         default: null,
//     },
//     partialLeaveReason: {
//         type: String,
//         default: null,
//     },
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Attendence", attendanceSchema);
// ***********************************************************************************************&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
// import mongoose from "mongoose";

// const attendanceSchema = new mongoose.Schema(
//   {
//     // ======================
//     // CORE
//     // ======================
//     employeeId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true
//     },

//     date: {
//       type: String, // "2024-09-18"
//       required: true
//     },

//     // ======================
//     // 🔴 OLD FIELDS (KEEP)
//     // ======================
//     inTime: { type: String },       // old flow
//     outTime: { type: String },      // old flow
//     totalTime: { type: String },    // old flow

//     location: {
//       lat: String,
//       lng: String
//     },

//     punchSource: String,

//     isPartialLeave: {
//       type: Boolean,
//       default: false
//     },

//     partialLeaveType: {
//       type: String,
//       enum: ['half-day-am', 'half-day-pm', 'short-leave', null],
//       default: null
//     },

    

//     partialLeaveReason: String,

//     // ======================
//     // 🟢 NEW FIELDS (LIVE SYSTEM)
//     // ======================
//     punchInAt: Date,
//     punchOutAt: Date,

//     workSeconds: { type: Number, default: 0 },
//     idleSeconds: { type: Number, default: 0 },
//     overtimeSeconds: { type: Number, default: 0 },

//     status: {
//       type: String,
//       enum: ["ACTIVE", "PRESENT", "ABSENT", "LEAVE", "AUTO"],
//       default: "ABSENT"
//     },

//     isLate: { type: Boolean, default: false },
//     isHalfDay: { type: Boolean, default: false }

//   },
//   { timestamps: true }
// );

// // one user per day
// attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

// export default mongoose.model("Attendance", attendanceSchema);




import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    // ======================
    // CORE
    // ======================
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    date: {
      type: String, // "2024-09-18"
      required: true
    },

    // ======================
    // 🔴 OLD FIELDS (KEEP)
    // ======================
    inTime: { type: String },       // old flow
    outTime: { type: String },      // old flow
    totalTime: { type: String },    // old flow

    location: {
      lat: String,
      lng: String
    },

    punchSource: String,

    isPartialLeave: {
      type: Boolean,
      default: false
    },

    partialLeaveType: {
      type: String,
      enum: ['half-day-am', 'half-day-pm', 'short-leave', null],
      default: null
    },

    partialLeaveReason: String,

    // ======================
    // 🟢 NEW FIELDS (LIVE SYSTEM)
    // ======================
    punchInAt: Date,
    punchOutAt: Date,

    workSeconds: { type: Number, default: 0 },
    idleSeconds: { type: Number, default: 0 },
    overtimeSeconds: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["ACTIVE", "PRESENT", "ABSENT", "LEAVE", "AUTO"],
      default: "ABSENT"
    },

    isLate: { type: Boolean, default: false },
    isHalfDay: { type: Boolean, default: false }

  },
  { timestamps: true }
);

// one user per day
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default mongoose.model("Attendance", attendanceSchema);


// import mongoose from "mongoose";

// const attendanceSchema = new mongoose.Schema(
//   {
//     employeeId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true
//     },

//     date: {
//       type: String,
//       required: true
//     },

//     // NEW FIELDS
//     punchInAt: Date,
//     punchOutAt: Date,
//     workSeconds: { type: Number, default: 0 },
//     idleSeconds: { type: Number, default: 0 },
//     overtimeSeconds: { type: Number, default: 0 },
//     status: {
//       type: String,
//       enum: ["ACTIVE", "PRESENT", "ABSENT", "LEAVE", "AUTO"],
//       default: "ABSENT"
//     },
//     isLate: { type: Boolean, default: false },
//     isHalfDay: { type: Boolean, default: false },

//     // OLD FIELDS
//     inTime: String,
//     outTime: String,
//     totalTime: String,
//     location: { lat: String, lng: String },
//     punchSource: String,
//     isPartialLeave: { type: Boolean, default: false },
//     partialLeaveType: {
//       type: String,
//       enum: ['half-day-am', 'half-day-pm', 'short-leave', null],
//       default: null
//     },
//     partialLeaveReason: String,
//   },
//   { timestamps: true }
// );

// // 🔴 YAHAN PAR DEFAULT EXPORT KARO
// const Attendance = mongoose.model("Attendance", attendanceSchema);

// export default Attendance; 


// ------------------------------------------------------------------------------------------------------------




// import mongoose from "mongoose";

// const attendanceSchema = new mongoose.Schema(
//   {
//     employeeId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Employee",
//       required: true,
//     },

//     date: {
//       type: Date,
//       required: true,
//     },

//     inTime: { 
//       type: String, 
//       required: true 
//     },

//     outTime: {
//       type: String,
//     },

//     status: {
//       type: String,
//       enum: ["present", "absent", "leave", "auto"],
//       default: "present",
//     },

//     totalTime: {
//       type: String,
//     },

//     punchSource: {
//       type: String, // "electron" | "web" | "mobile"
//     },

//     isPartialLeave: {
//       type: Boolean,
//       default: false,
//     },

//     partialLeaveType: {
//       type: String,
//       enum: ["half-day-am", "half-day-pm", "short-leave", null],
//       default: null,
//     },

//     partialLeaveReason: {
//       type: String,
//       default: null,
//     },

//     // FINAL APPROVED FIELDS
//     latitude: {
//       type: Number,
//     },

//     longitude: {
//       type: Number,
//     },

//     isWithinOfficeRadius: {
//       type: Boolean,
//       default: false,
//     },

//     totalActiveSeconds: {
//       type: Number,
//       default: 0,
//     },

//     idleSeconds: {
//       type: Number,
//       default: 0,
//     },

//     sessionStatus: {
//       type: String,
//       enum: ["RUNNING", "COMPLETED"],
//       default: "RUNNING",
//     },
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Attendance", attendanceSchema);
