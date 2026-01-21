// import mongoose from "mongoose";

// const taskSchema = new mongoose.Schema(
//   {
//     title: { type: String, required: true },
//     description: { type: String },
//     projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
//     assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//     priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
//     status: { type: String, enum: ["todo", "in-progress", "review", "done","complete"], default: "todo" },
//     estimatedHours: { type: Number, default: 0 }, 
//     actualHours: { type: Number, default: 0 }, 
//     progressPercentage: { type: Number, min: 0, max: 100, default: 0 },
//     startDate: { type: Date },
//     dueDate: { type: Date },
//     attachments: [{ type: String }], // file URLs
//   },
//   { timestamps: true }
// );

// export default mongoose.model("Task", taskSchema);




import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    
    // ✅ UPDATED: Frontend के सारे priority values accept करेंगे
    priority: { 
      type: String, 
      enum: [
        // Original values
        "low", "medium", "high", 
        // Frontend values (capitalized)
        "Low", "Medium", "High",
        // Alternative cases
        "LOW", "MEDIUM", "HIGH"
      ], 
      default: "medium" 
    },
    
    // ✅ UPDATED: Frontend के सारे status values accept करेंगे
    status: { 
      type: String, 
      enum: [
        // Original backend values
        "todo", "in-progress", "review", "done", "complete",
        
        // Frontend status values (Task Page से)
        "Planning", "In Progress", "Testing Phase", "Completed", 
        "Blocked", "On Hold", "Delayed", "Pending", "Cancelled",
        
        // Lowercase versions
        "planning", "in progress", "testing phase", "completed",
        "blocked", "on hold", "delayed", "pending", "cancelled",
        
        // Other possible variations
        "Todo", "In-Progress", "Testing", "Complete",
        "Blocked", "On-Hold", "Delayed", "Pending", "Cancelled",
        "todo", "in_progress", "testing", "complete"
      ], 
      default: "todo" 
    },
    
    estimatedHours: { type: Number, default: 0 }, 
    actualHours: { type: Number, default: 0 }, 
    progressPercentage: { type: Number, min: 0, max: 100, default: 0 },
    startDate: { type: Date },
    dueDate: { type: Date },
    attachments: [{ type: String }], // file URLs
  },
  { timestamps: true }
);

// Optional: Middleware to normalize values (case-insensitive)
taskSchema.pre('save', function(next) {
  // Normalize priority to lowercase
  if (this.priority && typeof this.priority === 'string') {
    this.priority = this.priority.toLowerCase();
  }
  
  // Normalize status (map frontend values to backend values)
  if (this.status && typeof this.status === 'string') {
    const status = this.status.toLowerCase();
    
    const statusMapping = {
      // Frontend -> Backend mapping
      'planning': 'todo',
      'pending': 'todo',
      'in progress': 'in-progress',
      'in-progress': 'in-progress',
      'in_progress': 'in-progress',
      'testing phase': 'review',
      'testing': 'review',
      'completed': 'done',
      'complete': 'done',
      'blocked': 'blocked',
      'on hold': 'on-hold',
      'on-hold': 'on-hold',
      'delayed': 'delayed',
      'cancelled': 'cancelled'
    };
    
    // Use mapped value or keep original if no mapping
    this.status = statusMapping[status] || status;
  }
  
  next();
});

export default mongoose.model("Task", taskSchema);