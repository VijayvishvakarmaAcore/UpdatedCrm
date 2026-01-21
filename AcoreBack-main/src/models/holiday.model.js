// import mongoose from "mongoose";

// const holidaySchema = new mongoose.Schema(
//   {
//     title: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     description: {
//       type: String,
//     },
//     date: {
//       type: Date,
//       required: true,
//     },
//     type: {
//       type: String,
//       enum: ["national", "company", "optional"],
//       default: "company",
//     },
//     createdBy: {
//       type: String,
//       required: true,
//     },
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Holiday", holidaySchema);




// holiday.model.js
import mongoose from "mongoose";

const holidaySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    date: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      enum: ["Public Holiday", "Company Event", "Optional Holiday", "national", "company", "optional", "automatic"],
      default: "Public Holiday",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    color: {
      type: String,
      default: "#3b82f6",
    },
    createdBy: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Holiday", holidaySchema);