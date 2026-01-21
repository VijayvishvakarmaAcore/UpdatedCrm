// import mongoose from "mongoose";

// const announcementSchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     description: {
//       type: String,
//       required: true,
//     },
//     createdBy: {
//       type: String, 
//       required: true,
//     },
//     department: {
//       type: String,
//       default: "all", // HR, IT, Sales, all
//     },

//     expiryDate: {
//       type: Date,
//       required: true,
//     },
//     attachments: [
//       {
//         url: String,
//         fileName: String,
//       },
//     ],
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Announcement", announcementSchema);


// 99999999999999999999999999999999



import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  createdBy: {
    type: String,
    required: true,
  },
  department: {
    type: String,
    default: "all",
    enum: ["all", "Technical", "General", "Update", "Security", "HR"]
  },
  expiryDate: {
    type: Date,
    required: true,
  },
  imageUrl: {
    type: String,
    default: "https://images.unsplash.com/photo-1551288049-bebda4e38f71"
  },
  attachments: [{
    url: String,
    fileName: String,
    fileType: String
  }],
  views: {
    type: Number,
    default: 0
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium"
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active"
  }
}, {
  timestamps: true,
});

const Announcement = mongoose.model("Announcement", announcementSchema);

export default Announcement;