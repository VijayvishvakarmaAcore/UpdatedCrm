// // controllers/adminOnboardingController.js
// const User = require('../models/User');
// const mongoose = require('mongoose');

// // ================= 1. GET ALL PENDING REGISTRATIONS =================
// exports.getPendingRegistrations = async (req, res) => {
//     try {
//         console.log("🔄 Fetching pending registrations...");
        
//         // Find users with pending status or no onboarding status
//         const pendingUsers = await User.find({
//             $or: [
//                 { onboardingStatus: 'pending' },
//                 { onboardingStatus: { $exists: false } },
//                 { isActive: false }
//             ]
//         })
//         .select('-password -__v')  // Password hide karo
//         .sort({ createdAt: -1 });  // Newest first
        
//         console.log(`✅ Found ${pendingUsers.length} pending users`);
        
//         return res.status(200).json({
//             success: true,
//             count: pendingUsers.length,
//             data: pendingUsers
//         });
        
//     } catch (error) {
//         console.error("❌ Error fetching pending users:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Server error while fetching pending registrations"
//         });
//     }
// };

// // ================= 2. COMPLETE EMPLOYEE ONBOARDING =================
// exports.completeEmployeeOnboarding = async (req, res) => {
//     const session = await mongoose.startSession();
    
//     try {
//         await session.startTransaction();
        
//         const { employeeId } = req.params;  // User ka ID
//         const hrData = req.body;
        
//         console.log("🎯 Onboarding Request Received:");
//         console.log("User ID:", employeeId);
//         console.log("HR Data Keys:", Object.keys(hrData));
        
//         // ===== STEP 1: FIND USER =====
//         console.log("🔍 Searching for user in database...");
        
//         let user = await User.findById(employeeId).session(session);
        
//         if (!user) {
//             console.log("❌ User not found by ID, checking by email...");
            
//             // Try by email as fallback
//             if (hrData.email) {
//                 user = await User.findOne({ email: hrData.email }).session(session);
//             }
            
//             if (!user) {
//                 await session.abortTransaction();
//                 console.log("❌ User not found at all");
                
//                 // List all users for debugging
//                 const allUsers = await User.find({}, 'name email _id').session(session);
//                 console.log("📋 All users in DB:", allUsers);
                
//                 return res.status(404).json({
//                     success: false,
//                     message: `User not found. Please check if user exists in database.`,
//                     availableUsers: allUsers
//                 });
//             }
//         }
        
//         console.log("✅ User Found:", {
//             name: user.name,
//             email: user.email,
//             _id: user._id
//         });
        
//         // ===== STEP 2: VALIDATE REQUIRED FIELDS =====
//         const requiredFields = ['department', 'designation', 'dateOfJoining'];
//         const missingFields = [];
        
//         requiredFields.forEach(field => {
//             if (!hrData[field]) {
//                 missingFields.push(field);
//             }
//         });
        
//         if (missingFields.length > 0) {
//             await session.abortTransaction();
//             return res.status(400).json({
//                 success: false,
//                 message: `Missing required fields: ${missingFields.join(', ')}`
//             });
//         }
        
//         // ===== STEP 3: GENERATE EMPLOYEE ID =====
//         let generatedEmployeeId = user.employeeId;
        
//         if (!generatedEmployeeId) {
//             const deptCode = (hrData.department || 'EMP').substring(0, 3).toUpperCase();
//             const year = new Date().getFullYear().toString().slice(-2);
//             const randomNum = Math.floor(1000 + Math.random() * 9000);
//             generatedEmployeeId = `${deptCode}${year}${randomNum}`;
//             console.log(`🆔 Generated Employee ID: ${generatedEmployeeId}`);
//         }
        
//         // ===== STEP 4: CALCULATE SALARY =====
//         const basicSalary = parseFloat(hrData.basicSalary) || 0;
//         const allowance = parseFloat(hrData.allowance) || 0;
//         const deduction = parseFloat(hrData.deduction) || 0;
//         const netSalary = basicSalary + allowance - deduction;
        
//         // ===== STEP 5: PREPARE UPDATE DATA =====
//         const updateData = {
//             // HR Information
//             employeeId: generatedEmployeeId,
//             department: hrData.department,
//             designation: hrData.designation,
//             employeeType: hrData.employeeType || 'full-time',
//             dateOfJoining: hrData.dateOfJoining,
            
//             // Work Details
//             workLocation: hrData.workLocation || '',
//             shiftTiming: hrData.shiftTiming || '9:00 AM - 6:00 PM',
//             probationPeriod: hrData.probationPeriod || '3 months',
            
//             // Salary Details
//             basicSalary: basicSalary,
//             allowance: allowance,
//             deduction: deduction,
//             netSalary: netSalary,
            
//             // Bank Details (preserve if already exists)
//             bankName: hrData.bankName || user.bankName || '',
//             accountNumber: hrData.accountNumber || user.accountNumber || '',
//             ifscCode: hrData.ifscCode || user.ifscCode || '',
            
//             // Role & Permissions
//             role: hrData.role || 'employee',
//             permissions: hrData.permissions || ['view_own_attendance'],
            
//             // HR Notes
//             hrNotes: hrData.hrNotes || '',
            
//             // Status
//             isActive: true,
//             onboardingStatus: 'completed',
            
//             // Anniversary Date
//             anniversaryDate: hrData.dateOfJoining,
            
//             // Timestamp
//             updatedAt: new Date()
//         };
        
//         // ===== STEP 6: UPDATE USER =====
//         console.log("🔄 Updating user with HR data...");
        
//         const updatedUser = await User.findByIdAndUpdate(
//             user._id,
//             updateData,
//             {
//                 new: true,
//                 runValidators: true,
//                 session: session
//             }
//         ).select('-password -__v');
        
//         await session.commitTransaction();
//         console.log("✅ User updated successfully!");
        
//         // ===== STEP 7: SEND RESPONSE =====
//         return res.status(200).json({
//             success: true,
//             message: `Employee ${updatedUser.name} onboarded successfully!`,
//             data: {
//                 _id: updatedUser._id,
//                 name: updatedUser.name,
//                 email: updatedUser.email,
//                 employeeId: updatedUser.employeeId,
//                 department: updatedUser.department,
//                 designation: updatedUser.designation,
//                 role: updatedUser.role,
//                 isActive: updatedUser.isActive,
//                 onboardingStatus: updatedUser.onboardingStatus,
//                 dateOfJoining: updatedUser.dateOfJoining
//             }
//         });
        
//     } catch (error) {
//         await session.abortTransaction();
        
//         console.error("❌ Onboarding Error:", error);
        
//         return res.status(500).json({
//             success: false,
//             message: `Onboarding failed: ${error.message}`,
//             error: process.env.NODE_ENV === 'development' ? error.stack : undefined
//         });
        
//     } finally {
//         session.endSession();
//     }
// };

// // ================= 3. DELETE PENDING REGISTRATION =================
// exports.deletePendingRegistration = async (req, res) => {
//     try {
//         const { employeeId } = req.params;
        
//         console.log(`🗑️ Deleting pending registration: ${employeeId}`);
        
//         const user = await User.findById(employeeId);
        
//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found"
//             });
//         }
        
//         // Check if already completed
//         if (user.onboardingStatus === 'completed' && user.isActive) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Cannot delete completed employee. Please deactivate instead."
//             });
//         }
        
//         await User.findByIdAndDelete(employeeId);
        
//         console.log(`✅ Registration deleted for: ${user.name}`);
        
//         return res.status(200).json({
//             success: true,
//             message: "Pending registration deleted successfully"
//         });
        
//     } catch (error) {
//         console.error("❌ Delete Error:", error);
//         return res.status(500).json({
//             success: false,
//             message: error.message
//         });
//     }
// };

// // ================= 4. GET SINGLE USER DETAILS =================
// exports.getUserDetails = async (req, res) => {
//     try {
//         const { employeeId } = req.params;
        
//         const user = await User.findById(employeeId)
//             .select('-password -__v');
        
//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found"
//             });
//         }
        
//         return res.status(200).json({
//             success: true,
//             data: user
//         });
        
//     } catch (error) {
//         console.error("❌ Get User Error:", error);
//         return res.status(500).json({
//             success: false,
//             message: error.message
//         });
//     }
// };

// // ================= 5. CHECK DATABASE STATUS =================
// exports.checkDatabaseStatus = async (req, res) => {
//     try {
//         const totalUsers = await User.countDocuments();
//         const pendingUsers = await User.countDocuments({ 
//             $or: [
//                 { onboardingStatus: 'pending' },
//                 { onboardingStatus: { $exists: false } }
//             ] 
//         });
//         const completedUsers = await User.countDocuments({ onboardingStatus: 'completed' });
        
//         return res.status(200).json({
//             success: true,
//             data: {
//                 totalUsers,
//                 pendingUsers,
//                 completedUsers,
//                 database: "Connected"
//             }
//         });
        
//     } catch (error) {
//         return res.status(500).json({
//             success: false,
//             message: "Database connection error",
//             error: error.message
//         });
//     }
// };


// controllers/adminOnboardingController.js
import User from '../models/user.model.js';
import mongoose from 'mongoose';

// ================= 1. GET ALL PENDING REGISTRATIONS =================
export const getPendingRegistrations = async (req, res) => {
    try {
        console.log("🔄 Fetching pending registrations...");
        
        // Find users with pending status or no onboarding status
        const pendingUsers = await User.find({
            $or: [
                { onboardingStatus: 'pending' },
                { onboardingStatus: { $exists: false } },
                { isActive: false }
            ]
        })
        .select('-password -__v')  // Password hide karo
        .sort({ createdAt: -1 });  // Newest first
        
        console.log(`✅ Found ${pendingUsers.length} pending users`);
        
        return res.status(200).json({
            success: true,
            count: pendingUsers.length,
            data: pendingUsers
        });
        
    } catch (error) {
        console.error("❌ Error fetching pending users:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching pending registrations"
        });
    }
};

// ================= 2. COMPLETE EMPLOYEE ONBOARDING =================
// export const completeEmployeeOnboarding = async (req, res) => {
//     const session = await mongoose.startSession();
    
//     try {
//         await session.startTransaction();
        
//         const { employeeId } = req.params;  // User ka ID
//         const hrData = req.body;
        
//         console.log("🎯 Onboarding Request Received:");
//         console.log("User ID:", employeeId);
//         console.log("HR Data Keys:", Object.keys(hrData));
        
//         // ===== STEP 1: FIND USER =====
//         console.log("🔍 Searching for user in database...");
        
//         let user = await User.findById(employeeId).session(session);
        
//         if (!user) {
//             console.log("❌ User not found by ID, checking by email...");
            
//             // Try by email as fallback
//             if (hrData.email) {
//                 user = await User.findOne({ email: hrData.email }).session(session);
//             }
            
//             if (!user) {
//                 await session.abortTransaction();
//                 console.log("❌ User not found at all");
                
//                 // List all users for debugging
//                 const allUsers = await User.find({}, 'name email _id').session(session);
//                 console.log("📋 All users in DB:", allUsers);
                
//                 return res.status(404).json({
//                     success: false,
//                     message: `User not found. Please check if user exists in database.`,
//                     availableUsers: allUsers
//                 });
//             }
//         }
        
//         console.log("✅ User Found:", {
//             name: user.name,
//             email: user.email,
//             _id: user._id
//         });
        
//         // ===== STEP 2: VALIDATE REQUIRED FIELDS =====
//         const requiredFields = ['department', 'designation', 'dateOfJoining'];
//         const missingFields = [];
        
//         requiredFields.forEach(field => {
//             if (!hrData[field]) {
//                 missingFields.push(field);
//             }
//         });
        
//         if (missingFields.length > 0) {
//             await session.abortTransaction();
//             return res.status(400).json({
//                 success: false,
//                 message: `Missing required fields: ${missingFields.join(', ')}`
//             });
//         }
        
//         // ===== STEP 3: GENERATE EMPLOYEE ID =====
//         let generatedEmployeeId = user.employeeId;
        
//         if (!generatedEmployeeId) {
//             const deptCode = (hrData.department || 'EMP').substring(0, 3).toUpperCase();
//             const year = new Date().getFullYear().toString().slice(-2);
//             const randomNum = Math.floor(1000 + Math.random() * 9000);
//             generatedEmployeeId = `${deptCode}${year}${randomNum}`;
//             console.log(`🆔 Generated Employee ID: ${generatedEmployeeId}`);
//         }
        
//         // ===== STEP 4: CALCULATE SALARY =====
//         const basicSalary = parseFloat(hrData.basicSalary) || 0;
//         const allowance = parseFloat(hrData.allowance) || 0;
//         const deduction = parseFloat(hrData.deduction) || 0;
//         const netSalary = basicSalary + allowance - deduction;
        
//         // ===== STEP 5: PREPARE UPDATE DATA =====
//         const updateData = {
//             // HR Information
//             employeeId: generatedEmployeeId,
//             department: hrData.department,
//             designation: hrData.designation,
//             employeeType: hrData.employeeType || 'full-time',
//             dateOfJoining: hrData.dateOfJoining,
            
//             // Work Details
//             workLocation: hrData.workLocation || '',
//             shiftTiming: hrData.shiftTiming || '9:00 AM - 6:00 PM',
//             probationPeriod: hrData.probationPeriod || '3 months',
            
//             // Salary Details
//             basicSalary: basicSalary,
//             allowance: allowance,
//             deduction: deduction,
//             netSalary: netSalary,
            
//             // Bank Details (preserve if already exists)
//             bankName: hrData.bankName || user.bankName || '',
//             accountNumber: hrData.accountNumber || user.accountNumber || '',
//             ifscCode: hrData.ifscCode || user.ifscCode || '',
            
//             // Role & Permissions
//             role: hrData.role || 'employee',
//             permissions: hrData.permissions || ['view_own_attendance'],
            
//             // HR Notes
//             hrNotes: hrData.hrNotes || '',
            
//             // Status
//             isActive: true,
//             onboardingStatus: 'completed',
            
//             // Anniversary Date
//             anniversaryDate: hrData.dateOfJoining,
            
//             // Timestamp
//             updatedAt: new Date()
//         };
        
//         // ===== STEP 6: UPDATE USER =====
//         console.log("🔄 Updating user with HR data...");
        
//         const updatedUser = await User.findByIdAndUpdate(
//             user._id,
//             updateData,
//             {
//                 new: true,
//                 runValidators: true,
//                 session: session
//             }
//         ).select('-password -__v');
        
//         await session.commitTransaction();
//         console.log("✅ User updated successfully!");
        
//         // ===== STEP 7: SEND RESPONSE =====
//         return res.status(200).json({
//             success: true,
//             message: `Employee ${updatedUser.name} onboarded successfully!`,
//             data: {
//                 _id: updatedUser._id,
//                 name: updatedUser.name,
//                 email: updatedUser.email,
//                 employeeId: updatedUser.employeeId,
//                 department: updatedUser.department,
//                 designation: updatedUser.designation,
//                 role: updatedUser.role,
//                 isActive: updatedUser.isActive,
//                 onboardingStatus: updatedUser.onboardingStatus,
//                 dateOfJoining: updatedUser.dateOfJoining
//             }
//         });
        
//     } catch (error) {
//         await session.abortTransaction();
        
//         console.error("❌ Onboarding Error:", error);
        
//         return res.status(500).json({
//             success: false,
//             message: `Onboarding failed: ${error.message}`,
//             error: process.env.NODE_ENV === 'development' ? error.stack : undefined
//         });
        
//     } finally {
//         session.endSession();
//     }
// };


// export const completeEmployeeOnboarding = async (req, res) => {
//     try {
//         const { employeeId } = req.params;  
//         const hrData = req.body;

//         let user = await User.findById(employeeId);

//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: "User not found"
//             });
//         }

//         // Validate required fields
//         const requiredFields = ['department', 'designation', 'dateOfJoining'];
//         const missing = requiredFields.filter(f => !hrData[f]);

//         if (missing.length) {
//             return res.status(400).json({
//                 success: false,
//                 message: `Missing fields: ${missing.join(', ')}`
//             });
//         }

//         const updateData = {
//             department: hrData.department,
//             designation: hrData.designation,
//             dateOfJoining: hrData.dateOfJoining,
//             isActive: true,
//             onboardingStatus: 'completed'
//         };

//         const updatedUser = await User.findByIdAndUpdate(user._id, updateData, {
//             new: true,
//             runValidators: true
//         });

//         return res.status(200).json({
//             success: true,
//             message: "Onboarding completed",
//             data: updatedUser
//         });

//     } catch (error) {
//         return res.status(500).json({
//             success: false,
//             message: `Onboarding failed: ${error.message}`
//         });
//     }
// };

export const completeEmployeeOnboarding = async (req, res) => {
    try {
        const { employeeId } = req.params;  
        const hrData = req.body;

        let user = await User.findById(employeeId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Validate required fields
        const requiredFields = ['department', 'designation', 'dateOfJoining'];
        const missing = requiredFields.filter(f => !hrData[f]);

        if (missing.length) {
            return res.status(400).json({
                success: false,
                message: `Missing fields: ${missing.join(', ')}`
            });
        }

        const updateData = {
            department: hrData.department,
            designation: hrData.designation,
            dateOfJoining: hrData.dateOfJoining,
            isActive: true,
            onboardingStatus: 'completed'
        };

        const updatedUser = await User.findByIdAndUpdate(user._id, updateData, {
            new: true,
            runValidators: true
        });

        return res.status(200).json({
            success: true,
            message: "Onboarding completed",
            data: updatedUser
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Onboarding failed: ${error.message}`
        });
    }
};

// ================= 3. DELETE PENDING REGISTRATION =================
export const deletePendingRegistration = async (req, res) => {
    try {
        const { employeeId } = req.params;
        
        console.log(`🗑️ Deleting pending registration: ${employeeId}`);
        
        const user = await User.findById(employeeId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Check if already completed
        if (user.onboardingStatus === 'completed' && user.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete completed employee. Please deactivate instead."
            });
        }
        
        await User.findByIdAndDelete(employeeId);
        
        console.log(`✅ Registration deleted for: ${user.name}`);
        
        return res.status(200).json({
            success: true,
            message: "Pending registration deleted successfully"
        });
        
    } catch (error) {
        console.error("❌ Delete Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= 4. GET SINGLE USER DETAILS =================
export const getUserDetails = async (req, res) => {
    try {
        const { employeeId } = req.params;
        
        const user = await User.findById(employeeId)
            .select('-password -__v');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        return res.status(200).json({
            success: true,
            data: user
        });
        
    } catch (error) {
        console.error("❌ Get User Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= 5. CHECK DATABASE STATUS =================
export const checkDatabaseStatus = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const pendingUsers = await User.countDocuments({ 
            $or: [
                { onboardingStatus: 'pending' },
                { onboardingStatus: { $exists: false } }
            ] 
        });
        const completedUsers = await User.countDocuments({ onboardingStatus: 'completed' });
        
        return res.status(200).json({
            success: true,
            data: {
                totalUsers,
                pendingUsers,
                completedUsers,
                database: "Connected"
            }
        });
        
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Database connection error",
            error: error.message
        });
    }
};

// Default export (if needed)
export default {
    getPendingRegistrations,
    completeEmployeeOnboarding,
    deletePendingRegistration,
    getUserDetails,
    checkDatabaseStatus
};