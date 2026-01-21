// // services/onboardingSlice.js
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosInstance";

// const API_BASE = "http://localhost:5000/api/admin";

// // ================= PENDING ONBOARDING =================
// export const fetchPendingOnboarding = createAsyncThunk(
//   "onboarding/fetchPendingOnboarding",
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(`${API_BASE}/pending-onboarding`);
//       return res.data?.data || [];
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to load pending onboarding";
//       return rejectWithValue(message);
//     }
//   }
// );

// // ================= COMPLETE ONBOARDING =================
// export const completeOnboarding = createAsyncThunk(
//   "onboarding/completeOnboarding",
//   async ({ employeeId, onboardingData }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.put(
//         `${API_BASE}/complete-onboarding/${employeeId}`,
//         onboardingData
//       );
//       return res.data;
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to complete onboarding";
//       return rejectWithValue(message);
//     }
//   }
// );

// // ================= GET EMPLOYEE DETAILS =================
// export const getEmployeeDetails = createAsyncThunk(
//   "onboarding/getEmployeeDetails",
//   async (employeeId, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(`${API_BASE}/employee/${employeeId}`);
//       return res.data;
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to load employee details";
//       return rejectWithValue(message);
//     }
//   }
// );

// const onboardingSlice = createSlice({
//   name: "onboarding",
//   initialState: {
//     pendingEmployees: [],
//     pendingLoading: false,
//     pendingError: null,
    
//     completeLoading: false,
//     completeError: null,
//     completeSuccess: false,
    
//     selectedEmployee: null,
//     employeeDetails: null,
//     detailsLoading: false,
//     detailsError: null,
    
//     // Real-time updates
//     lastUpdate: null,
//     newRegistrations: 0,
    
//     // Statistics
//     stats: {
//       totalPending: 0,
//       approvedToday: 0,
//       rejectedToday: 0
//     }
//   },
//   reducers: {
//     setSelectedEmployee: (state, action) => {
//       state.selectedEmployee = action.payload;
//     },
//     clearSelectedEmployee: (state) => {
//       state.selectedEmployee = null;
//       state.employeeDetails = null;
//     },
//     resetCompleteStatus: (state) => {
//       state.completeSuccess = false;
//       state.completeError = null;
//     },
//     setEmployeeFormData: (state, action) => {
//       state.employeeDetails = action.payload;
//     },
//     incrementNewRegistrations: (state) => {
//       state.newRegistrations += 1;
//     },
//     resetNewRegistrations: (state) => {
//       state.newRegistrations = 0;
//     },
//     updateStats: (state, action) => {
//       state.stats = action.payload;
//     },
//     removeFromPending: (state, action) => {
//       state.pendingEmployees = state.pendingEmployees.filter(
//         emp => emp._id !== action.payload
//       );
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       // ===== PENDING ONBOARDING =====
//       .addCase(fetchPendingOnboarding.pending, (state) => {
//         state.pendingLoading = true;
//         state.pendingError = null;
//       })
//       .addCase(fetchPendingOnboarding.fulfilled, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingEmployees = action.payload;
//         state.stats.totalPending = action.payload.length;
//         state.lastUpdate = new Date().toISOString();
//       })
//       .addCase(fetchPendingOnboarding.rejected, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingError = action.payload;
//       })
      
//       // ===== GET EMPLOYEE DETAILS =====
//       .addCase(getEmployeeDetails.pending, (state) => {
//         state.detailsLoading = true;
//         state.detailsError = null;
//       })
//       .addCase(getEmployeeDetails.fulfilled, (state, action) => {
//         state.detailsLoading = false;
//         state.employeeDetails = action.payload.data || action.payload;
//       })
//       .addCase(getEmployeeDetails.rejected, (state, action) => {
//         state.detailsLoading = false;
//         state.detailsError = action.payload;
//       })
      
//       // ===== COMPLETE ONBOARDING =====
//       .addCase(completeOnboarding.pending, (state) => {
//         state.completeLoading = true;
//         state.completeError = null;
//         state.completeSuccess = false;
//       })
//       .addCase(completeOnboarding.fulfilled, (state, action) => {
//         state.completeLoading = false;
//         state.completeSuccess = true;
//         // Remove from pending list
//         state.pendingEmployees = state.pendingEmployees.filter(
//           emp => emp._id !== action.payload.data?._id
//         );
//         state.selectedEmployee = null;
//         state.employeeDetails = null;
//         state.stats.totalPending = state.pendingEmployees.length;
//         state.stats.approvedToday += 1;
//       })
//       .addCase(completeOnboarding.rejected, (state, action) => {
//         state.completeLoading = false;
//         state.completeError = action.payload;
//         state.completeSuccess = false;
//       });
//   },
// });

// export const { 
//   setSelectedEmployee, 
//   clearSelectedEmployee, 
//   resetCompleteStatus,
//   setEmployeeFormData,
//   incrementNewRegistrations,
//   resetNewRegistrations,
//   updateStats,
//   removeFromPending
// } = onboardingSlice.actions;

// export default onboardingSlice.reducer;




// // onboardingSlice.js
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosInstance";

// const API_BASE = "http://localhost:5000/api/admin";

// // ================= PENDING ONBOARDING =================
// export const fetchPendingOnboarding = createAsyncThunk(
//   "onboarding/fetchPendingOnboarding",
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(`${API_BASE}/pending-onboarding`);
//       return Array.isArray(res.data) ? res.data : res.data?.data || [];
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to load pending onboarding";
//       return rejectWithValue(message);
//     }
//   }
// );

// // ================= COMPLETE ONBOARDING =================
// export const completeOnboarding = createAsyncThunk(
//   "onboarding/completeOnboarding",
//   async ({ employeeId, formData }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.post(
//         `${API_BASE}/complete-onboarding/${employeeId}`,
//         formData
//       );
//       return res.data;
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to complete onboarding";
//       return rejectWithValue(message);
//     }
//   }
// );

// const onboardingSlice = createSlice({
//   name: "onboarding",
//   initialState: {
//     // Pending Onboarding
//     pendingOnboarding: [],
//     pendingLoading: false,
//     pendingError: null,

//     // Complete Onboarding
//     completeLoading: false,
//     completeError: null,
//     completeSuccess: false,
//   },
//   reducers: {
//     clearCompleteStatus: (state) => {
//       state.completeSuccess = false;
//       state.completeError = null;
//     },
//     clearPendingError: (state) => {
//       state.pendingError = null;
//     },
//     clearAllOnboarding: (state) => {
//       state.pendingOnboarding = [];
//       state.pendingError = null;
//       state.completeError = null;
//       state.completeSuccess = false;
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       // ===== PENDING ONBOARDING =====
//       .addCase(fetchPendingOnboarding.pending, (state) => {
//         state.pendingLoading = true;
//         state.pendingError = null;
//       })
//       .addCase(fetchPendingOnboarding.fulfilled, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingOnboarding = action.payload || [];
//       })
//       .addCase(fetchPendingOnboarding.rejected, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingError = action.payload;
//       })

//       // ===== COMPLETE ONBOARDING =====
//       .addCase(completeOnboarding.pending, (state) => {
//         state.completeLoading = true;
//         state.completeError = null;
//         state.completeSuccess = false;
//       })
//       .addCase(completeOnboarding.fulfilled, (state, action) => {
//         state.completeLoading = false;
//         state.completeSuccess = true;
//         // Remove from pending list
//         state.pendingOnboarding = state.pendingOnboarding.filter(
//           (emp) => emp._id !== action.payload.data?._id
//         );
//       })
//       .addCase(completeOnboarding.rejected, (state, action) => {
//         state.completeLoading = false;
//         state.completeError = action.payload;
//         state.completeSuccess = false;
//       });
//   },
// });

// export const { clearCompleteStatus, clearPendingError, clearAllOnboarding } = onboardingSlice.actions;
// export default onboardingSlice.reducer;


// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosInstance";

// const API_BASE = "http://localhost:5000/api/admin";

// // ================= FETCH PENDING ONBOARDING =================
// export const fetchPendingOnboarding = createAsyncThunk(
//   "onboarding/fetchPending",
//   async (_, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.get(`${API_BASE}/pending-onboarding`);
//       return Array.isArray(response.data) ? response.data : response.data?.data || [];
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to load pending registrations";
//       return rejectWithValue(message);
//     }
//   }
// );

// // ================= COMPLETE ONBOARDING =================
// export const completeOnboarding = createAsyncThunk(
//   "onboarding/complete",
//   async ({ employeeId, employeeData }, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.patch(
//         `${API_BASE}/complete-onboarding/${employeeId}`,
//         employeeData
//       );
//       return response.data;
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to complete onboarding";
//       return rejectWithValue(message);
//     }
//   }
// );

// // ================= DELETE PENDING REGISTRATION =================
// export const deletePendingRegistration = createAsyncThunk(
//   "onboarding/delete",
//   async (employeeId, { rejectWithValue }) => {
//     try {
//       await axiosInstance.delete(`${API_BASE}/pending-onboarding/${employeeId}`);
//       return employeeId;
//     } catch (err) {
//       const message =
//         err.response?.data?.message ||
//         err.response?.data?.error ||
//         err.message ||
//         "Failed to delete registration";
//       return rejectWithValue(message);
//     }
//   }
// );

// const onboardingSlice = createSlice({
//   name: "onboarding",
//   initialState: {
//     pendingEmployees: [],
//     pendingLoading: false,
//     pendingError: null,
//     completeLoading: false,
//     completeError: null,
//     selectedEmployee: null,
//     searchTerm: "",
//     successMessage: null,
//   },
//   reducers: {
//     // ✅ ADD THESE REDUCERS
//     setSelectedEmployee: (state, action) => {
//       state.selectedEmployee = action.payload;
//     },
//     clearSelectedEmployee: (state) => {
//       state.selectedEmployee = null;
//     },
//     setSearchTerm: (state, action) => {
//       state.searchTerm = action.payload;
//     },
//     clearAllOnboarding: (state) => {
//       state.pendingEmployees = [];
//       state.selectedEmployee = null;
//       state.searchTerm = "";
//       state.successMessage = null;
//       state.pendingError = null;
//       state.completeError = null;
//     },
//     clearPendingError: (state) => {
//       state.pendingError = null;
//     },
//     clearCompleteStatus: (state) => {
//       state.completeLoading = false;
//       state.completeError = null;
//       state.successMessage = null;
//     },
//     clearSuccessMessage: (state) => {
//       state.successMessage = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       // ===== FETCH PENDING =====
//       .addCase(fetchPendingOnboarding.pending, (state) => {
//         state.pendingLoading = true;
//         state.pendingError = null;
//       })
//       .addCase(fetchPendingOnboarding.fulfilled, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingEmployees = action.payload || [];
//       })
//       .addCase(fetchPendingOnboarding.rejected, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingError = action.payload;
//       })
      
//       // ===== COMPLETE ONBOARDING =====
//       .addCase(completeOnboarding.pending, (state) => {
//         state.completeLoading = true;
//         state.completeError = null;
//       })
//       // .addCase(completeOnboarding.fulfilled, (state, action) => {
//       //   state.completeLoading = false;
//       //   state.successMessage = action.payload?.message || "Onboarding completed successfully!";
//       //   // Remove from pending list
//       //   state.pendingEmployees = state.pendingEmployees.filter(
//       //     emp => emp._id !== action.payload?.data?._id
//       //   );
//       //   state.selectedEmployee = null;
//       // })


//       // completeOnboarding के fulfilled case में:
// .addCase(completeOnboarding.fulfilled, (state, action) => {
//   state.completeLoading = false;
  
//   if (action.payload?.status === true) {
//     state.successMessage = action.payload?.message || "Onboarding completed successfully!";
//     // Remove from pending list
//     state.pendingEmployees = state.pendingEmployees.filter(
//       emp => emp._id !== action.payload?.data?._id
//     );
//     state.selectedEmployee = null;
//   } else {
//     state.completeError = action.payload?.message || "Something went wrong";
//   }
// })
//       .addCase(completeOnboarding.rejected, (state, action) => {
//         state.completeLoading = false;
//         state.completeError = action.payload;
//       })
      
//       // ===== DELETE PENDING =====
//       .addCase(deletePendingRegistration.pending, (state) => {
//         state.pendingLoading = true;
//       })
//       .addCase(deletePendingRegistration.fulfilled, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingEmployees = state.pendingEmployees.filter(
//           emp => emp._id !== action.payload
//         );
//         if (state.selectedEmployee?._id === action.payload) {
//           state.selectedEmployee = null;
//         }
//       })
//       .addCase(deletePendingRegistration.rejected, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingError = action.payload;
//       });
//   },
// });

// // ✅ EXPORT ALL ACTIONS
// export const {
//   setSelectedEmployee,
//   clearSelectedEmployee,
//   setSearchTerm,
//   clearAllOnboarding,
//   clearPendingError,
//   clearCompleteStatus,
//   clearSuccessMessage,
// } = onboardingSlice.actions;

// export default onboardingSlice.reducer;




// // onboardingSlice.js - UPDATED
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosInstance";

// const API_BASE = "http://localhost:5000/api/admin-onboarding";

// // ================= FETCH PENDING REGISTRATIONS =================
// export const fetchPendingOnboarding = createAsyncThunk(
//   "onboarding/fetchPending",
//   async (_, { rejectWithValue }) => {
//     try {
//       console.log("🔄 Fetching pending registrations...");
      
//       const response = await axiosInstance.get(`${API_BASE}/pending-registrations`);
      
//       console.log("✅ Pending registrations received:", response.data.data?.length || 0);
      
//       if (response.data.success) {
//         return response.data.data || [];
//       } else {
//         return rejectWithValue(response.data.message || "Failed to fetch");
//       }
      
//     } catch (err) {
//       console.error("❌ Fetch error:", err);
//       return rejectWithValue(err.response?.data?.message || err.message);
//     }
//   }
// );

// // ================= COMPLETE ONBOARDING =================
// export const completeOnboarding = createAsyncThunk(
//   "onboarding/complete",
//   async ({ employeeId, employeeData }, { rejectWithValue }) => {
//     try {
//       console.log("🚀 Completing onboarding for:", employeeId);
//       console.log("📦 Data being sent:", employeeData);
      
//       const response = await axiosInstance.patch(
//         `${API_BASE}/complete-onboarding/${employeeId}`,
//         employeeData
//       );
      
//       console.log("✅ Onboarding response:", response.data);
      
//       if (response.data.success) {
//         return response.data;
//       } else {
//         return rejectWithValue(response.data.message || "Onboarding failed");
//       }
      
//     } catch (err) {
//       console.error("❌ Onboarding error:", {
//         message: err.message,
//         status: err.response?.status,
//         data: err.response?.data
//       });
      
//       return rejectWithValue(err.response?.data?.message || err.message);
//     }
//   }
// );

// // ================= DELETE PENDING REGISTRATION =================
// export const deletePendingRegistration = createAsyncThunk(
//   "onboarding/delete",
//   async (employeeId, { rejectWithValue }) => {
//     try {
//       console.log("🗑️ Deleting registration:", employeeId);
      
//       const response = await axiosInstance.delete(
//         `${API_BASE}/pending-registration/${employeeId}`
//       );
      
//       console.log("✅ Delete response:", response.data);
      
//       if (response.data.success) {
//         return employeeId;
//       } else {
//         return rejectWithValue(response.data.message || "Delete failed");
//       }
      
//     } catch (err) {
//       console.error("❌ Delete error:", err);
//       return rejectWithValue(err.response?.data?.message || err.message);
//     }
//   }
// );

// // ================= GET USER DETAILS =================
// export const getUserDetails = createAsyncThunk(
//   "onboarding/getUserDetails",
//   async (employeeId, { rejectWithValue }) => {
//     try {
//       const response = await axiosInstance.get(
//         `${API_BASE}/user/${employeeId}`
//       );
      
//       if (response.data.success) {
//         return response.data.data;
//       } else {
//         return rejectWithValue(response.data.message);
//       }
      
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || err.message);
//     }
//   }
// );

// // ================= SLICE =================
// const onboardingSlice = createSlice({
//   name: "onboarding",
//   initialState: {
//     pendingEmployees: [],
//     pendingLoading: false,
//     pendingError: null,
//     completeLoading: false,
//     completeError: null,
//     selectedEmployee: null,
//     searchTerm: "",
//     successMessage: null,
//   },
//   reducers: {
//     setSelectedEmployee: (state, action) => {
//       console.log("👤 Setting selected employee:", action.payload?._id);
//       state.selectedEmployee = action.payload;
//     },
//     clearSelectedEmployee: (state) => {
//       state.selectedEmployee = null;
//     },
//     setSearchTerm: (state, action) => {
//       state.searchTerm = action.payload;
//     },
//     clearSuccessMessage: (state) => {
//       state.successMessage = null;
//     },
//     clearErrors: (state) => {
//       state.pendingError = null;
//       state.completeError = null;
//     },
//     clearAll: (state) => {
//       state.pendingEmployees = [];
//       state.selectedEmployee = null;
//       state.searchTerm = "";
//       state.successMessage = null;
//       state.pendingError = null;
//       state.completeError = null;
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       // Fetch Pending
//       .addCase(fetchPendingOnboarding.pending, (state) => {
//         state.pendingLoading = true;
//         state.pendingError = null;
//       })
//       .addCase(fetchPendingOnboarding.fulfilled, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingEmployees = action.payload || [];
//         console.log("✅ Pending employees updated:", state.pendingEmployees.length);
//       })
//       .addCase(fetchPendingOnboarding.rejected, (state, action) => {
//         state.pendingLoading = false;
//         state.pendingError = action.payload;
//         console.error("❌ Fetch rejected:", action.payload);
//       })
      
//       // Complete Onboarding
//       .addCase(completeOnboarding.pending, (state) => {
//         state.completeLoading = true;
//         state.completeError = null;
//       })
//       .addCase(completeOnboarding.fulfilled, (state, action) => {
//         state.completeLoading = false;
//         state.successMessage = action.payload.message;
        
//         // Remove from pending list
//         state.pendingEmployees = state.pendingEmployees.filter(
//           emp => emp._id !== action.payload.data._id
//         );
        
//         state.selectedEmployee = null;
//         console.log("✅ Onboarding completed successfully!");
//       })
//       .addCase(completeOnboarding.rejected, (state, action) => {
//         state.completeLoading = false;
//         state.completeError = action.payload;
//         console.error("❌ Onboarding rejected:", action.payload);
//       })
      
//       // Delete Pending
//       .addCase(deletePendingRegistration.fulfilled, (state, action) => {
//         state.pendingEmployees = state.pendingEmployees.filter(
//           emp => emp._id !== action.payload
//         );
        
//         if (state.selectedEmployee?._id === action.payload) {
//           state.selectedEmployee = null;
//         }
        
//         console.log("✅ Registration deleted:", action.payload);
//       });
//   }
// });

// export const {
//   setSelectedEmployee,
//   clearSelectedEmployee,
//   setSearchTerm,
//   clearSuccessMessage,
//   clearErrors,
//   clearAll
// } = onboardingSlice.actions;

// export default onboardingSlice.reducer;



// 77777777777777777777777

// onboardingSlice.js - COMPLETE WORKING VERSION
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/axiosInstance";

// ================= API CALLS =================
export const fetchPendingOnboarding = createAsyncThunk(
  "onboarding/fetchPending",
  async (_, { rejectWithValue }) => {
    try {
      console.log("🔄 Fetching pending registrations...");
      
      const response = await axiosInstance.get('/api/admin-onboarding/pending-registrations');
      console.log("✅ API Response:", response.data);
      
      if (response.data.success) {
        console.log(`📊 Found ${response.data.data?.length || 0} pending users`);
        return response.data.data || [];
      } else {
        console.error("❌ API Error:", response.data.message);
        return rejectWithValue(response.data.message);
      }
      
    } catch (err) {
      console.error("❌ Network Error:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data
      });
      return rejectWithValue(
        err.response?.data?.message || 
        err.response?.data?.error || 
        err.message || 
        "Network Error"
      );
    }
  }
);

export const completeOnboarding = createAsyncThunk(
  "onboarding/complete",
  async ({ employeeId, employeeData }, { rejectWithValue }) => {
    try {
      console.log("🚀 Completing onboarding for:", employeeId);
      console.log("📦 Sending data:", employeeData);
      
      const response = await axiosInstance.put(
        `/api/admin-onboarding/complete-onboarding/${employeeId}`,
        employeeData
      );
      
      console.log("✅ Onboarding response:", response.data);
      
      if (response.data.success) {
        return response.data;
      } else {
        return rejectWithValue(response.data.message);
      }
      
    } catch (err) {
      console.error("❌ Onboarding failed:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data
      });
      
      return rejectWithValue(
        err.response?.data?.message || 
        err.response?.data?.error || 
        err.message || 
        "Failed to complete onboarding"
      );
    }
  }
);

export const deletePendingRegistration = createAsyncThunk(
  "onboarding/delete",
  async (employeeId, { rejectWithValue }) => {
    try {
      console.log("🗑️ Deleting:", employeeId);
      
      const response = await axiosInstance.delete(
        `/api/admin-onboarding/pending-registration/${employeeId}`
      );
      
      console.log("✅ Delete response:", response.data);
      
      if (response.data.success) {
        return employeeId;
      } else {
        return rejectWithValue(response.data.message);
      }
      
    } catch (err) {
      console.error("❌ Delete error:", err);
      return rejectWithValue(
        err.response?.data?.message || 
        err.response?.data?.error || 
        err.message
      );
    }
  }
);

// ================= SLICE =================
const onboardingSlice = createSlice({
  name: "onboarding",
  initialState: {
    pendingEmployees: [],
    pendingLoading: false,
    pendingError: null,
    completeLoading: false,
    completeError: null,
    selectedEmployee: null,
    searchTerm: "",
    successMessage: null,
  },
  reducers: {
    setSelectedEmployee: (state, action) => {
      console.log("👤 Setting selected employee:", action.payload?._id);
      state.selectedEmployee = action.payload;
    },
    
    clearSelectedEmployee: (state) => {
      state.selectedEmployee = null;
    },
    
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    
    clearPendingError: (state) => {
      state.pendingError = null;
    },
    
    clearCompleteError: (state) => {
      state.completeError = null;
    },
    
    clearAllErrors: (state) => {
      state.pendingError = null;
      state.completeError = null;
    },
    
    resetOnboardingState: (state) => {
      state.pendingEmployees = [];
      state.selectedEmployee = null;
      state.searchTerm = "";
      state.successMessage = null;
      state.pendingError = null;
      state.completeError = null;
      state.pendingLoading = false;
      state.completeLoading = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // ===== FETCH PENDING =====
      .addCase(fetchPendingOnboarding.pending, (state) => {
        state.pendingLoading = true;
        state.pendingError = null;
      })
      .addCase(fetchPendingOnboarding.fulfilled, (state, action) => {
        state.pendingLoading = false;
        state.pendingEmployees = action.payload || [];
        console.log("✅ State updated with", state.pendingEmployees.length, "users");
      })
      .addCase(fetchPendingOnboarding.rejected, (state, action) => {
        state.pendingLoading = false;
        state.pendingError = action.payload;
        console.error("❌ Fetch rejected:", action.payload);
      })
      
      // ===== COMPLETE ONBOARDING =====
      .addCase(completeOnboarding.pending, (state) => {
        state.completeLoading = true;
        state.completeError = null;
        state.successMessage = null;
      })
      .addCase(completeOnboarding.fulfilled, (state, action) => {
        state.completeLoading = false;
        state.successMessage = action.payload.message;
        
        // Remove from pending list
        state.pendingEmployees = state.pendingEmployees.filter(
          emp => emp._id !== action.payload.data._id
        );
        
        state.selectedEmployee = null;
        console.log("✅ Onboarding completed, removed from list");
      })
      .addCase(completeOnboarding.rejected, (state, action) => {
        state.completeLoading = false;
        state.completeError = action.payload;
        console.error("❌ Onboarding rejected:", action.payload);
      })
      
      // ===== DELETE PENDING =====
      .addCase(deletePendingRegistration.pending, (state) => {
        state.pendingLoading = true;
      })
      .addCase(deletePendingRegistration.fulfilled, (state, action) => {
        state.pendingLoading = false;
        
        // Remove from pending list
        state.pendingEmployees = state.pendingEmployees.filter(
          emp => emp._id !== action.payload
        );
        
        // Clear selected if deleted
        if (state.selectedEmployee?._id === action.payload) {
          state.selectedEmployee = null;
        }
        
        console.log("✅ Deleted from state:", action.payload);
      })
      .addCase(deletePendingRegistration.rejected, (state, action) => {
        state.pendingLoading = false;
        state.pendingError = action.payload;
        console.error("❌ Delete rejected:", action.payload);
      });
  }
});

export const {
  setSelectedEmployee,
  clearSelectedEmployee,
  setSearchTerm,
  clearSuccessMessage,
  clearPendingError,
  clearCompleteError,
  clearAllErrors,
  resetOnboardingState
} = onboardingSlice.actions;

export default onboardingSlice.reducer;