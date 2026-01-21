// // redux/slices/attendanceDashboardSlice.js
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosInstance";

// // Async Thunks
// export const fetchDailyAttendance = createAsyncThunk(
//   "attendanceDashboard/fetchDaily",
//   async (date, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/attendance-dashboard/daily?date=${date}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to load daily attendance");
//     }
//   }
// );

// export const fetchWeeklyTrend = createAsyncThunk(
//   "attendanceDashboard/fetchWeeklyTrend",
//   async ({ startDate, endDate }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/attendance-dashboard/weekly-trend?startDate=${startDate}&endDate=${endDate}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to load weekly trend");
//     }
//   }
// );

// export const fetchMonthlyReport = createAsyncThunk(
//   "attendanceDashboard/fetchMonthlyReport",
//   async ({ month, year }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/attendance-dashboard/monthly-report?month=${month}&year=${year}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to load monthly report");
//     }
//   }
// );

// export const markAttendance = createAsyncThunk(
//   "attendanceDashboard/markAttendance",
//   async ({ employeeId, date, status, remarks }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.post(
//         "/api/attendance-dashboard/mark",
//         { employeeId, date, status, remarks }
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to mark attendance");
//     }
//   }
// );

// const attendanceDashboardSlice = createSlice({
//   name: "attendanceDashboard",
//   initialState: {
//     // Daily View
//     daily: {
//       summary: null,
//       employees: [],
//       loading: false,
//       error: null
//     },
    
//     // Weekly View
//     weekly: {
//       data: [],
//       loading: false,
//       error: null
//     },
    
//     // Monthly View
//     monthly: {
//       data: null,
//       loading: false,
//       error: null
//     },
    
//     // Real-time
//     liveUpdates: [],
//     socketConnected: false,
    
//     // Filters
//     filters: {
//       department: "All",
//       status: "All",
//       search: ""
//     }
//   },
  
//   reducers: {
//     // Real-time updates
//     addLiveUpdate: (state, action) => {
//       state.liveUpdates.unshift({
//         ...action.payload,
//         id: Date.now(),
//         timestamp: new Date().toISOString()
//       });
      
//       // Keep only last 20 updates
//       if (state.liveUpdates.length > 20) {
//         state.liveUpdates.pop();
//       }
//     },
    
//     // Update employee status in real-time
//     updateEmployeeStatus: (state, action) => {
//       const { employeeId, status, workHours, isLate } = action.payload;
      
//       const employeeIndex = state.daily.employees.findIndex(
//         emp => emp._id === employeeId || emp.employeeId === employeeId
//       );
      
//       if (employeeIndex !== -1) {
//         state.daily.employees[employeeIndex] = {
//           ...state.daily.employees[employeeIndex],
//           status,
//           workHours: workHours || state.daily.employees[employeeIndex].workHours,
//           isLate: isLate || state.daily.employees[employeeIndex].isLate,
//           lastUpdated: new Date().toISOString()
//         };
//       }
//     },
    
//     // Update filters
//     setDepartmentFilter: (state, action) => {
//       state.filters.department = action.payload;
//     },
    
//     setStatusFilter: (state, action) => {
//       state.filters.status = action.payload;
//     },
    
//     setSearchFilter: (state, action) => {
//       state.filters.search = action.payload;
//     },
    
//     // Clear filters
//     clearFilters: (state) => {
//       state.filters = {
//         department: "All",
//         status: "All",
//         search: ""
//       };
//     },
    
//     // Clear live updates
//     clearLiveUpdates: (state) => {
//       state.liveUpdates = [];
//     },
    
//     // Socket connection status
//     setSocketConnected: (state, action) => {
//       state.socketConnected = action.payload;
//     }
//   },
  
//   extraReducers: (builder) => {
//     // Daily attendance
//     builder
//       .addCase(fetchDailyAttendance.pending, (state) => {
//         state.daily.loading = true;
//         state.daily.error = null;
//       })
//       .addCase(fetchDailyAttendance.fulfilled, (state, action) => {
//         state.daily.loading = false;
//         state.daily.summary = action.payload.summary;
//         state.daily.employees = action.payload.employees;
//       })
//       .addCase(fetchDailyAttendance.rejected, (state, action) => {
//         state.daily.loading = false;
//         state.daily.error = action.payload;
//       })
      
//       // Weekly trend
//       .addCase(fetchWeeklyTrend.pending, (state) => {
//         state.weekly.loading = true;
//         state.weekly.error = null;
//       })
//       .addCase(fetchWeeklyTrend.fulfilled, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.data = action.payload.summary || [];
//       })
//       .addCase(fetchWeeklyTrend.rejected, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.error = action.payload;
//       })
      
//       // Monthly report
//       .addCase(fetchMonthlyReport.pending, (state) => {
//         state.monthly.loading = true;
//         state.monthly.error = null;
//       })
//       .addCase(fetchMonthlyReport.fulfilled, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.data = action.payload;
//       })
//       .addCase(fetchMonthlyReport.rejected, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.error = action.payload;
//       })
      
//       // Mark attendance
//       .addCase(markAttendance.fulfilled, (state, action) => {
//         // Update employee in daily list
//         const updatedEmployee = action.payload;
//         const index = state.daily.employees.findIndex(
//           emp => emp._id === updatedEmployee._id || emp.employeeId === updatedEmployee.employeeId
//         );
        
//         if (index !== -1) {
//           state.daily.employees[index] = {
//             ...state.daily.employees[index],
//             status: updatedEmployee.status.toUpperCase(),
//             isLate: updatedEmployee.isLate,
//             isHalfDay: updatedEmployee.isHalfDay,
//             isManual: true
//           };
//         }
//       });
//   }
// });

// export const {
//   addLiveUpdate,
//   updateEmployeeStatus,
//   setDepartmentFilter,
//   setStatusFilter,
//   setSearchFilter,
//   clearFilters,
//   clearLiveUpdates,
//   setSocketConnected
// } = attendanceDashboardSlice.actions;

// export default attendanceDashboardSlice.reducer;


// ***************************************************&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&


// redux/slices/attendanceDashboardSlice.js
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosInstance";

// // Async Thunks
// export const fetchDailyAttendance = createAsyncThunk(
//   "attendanceDashboard/fetchDaily",
//   async (date, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/attendance/daily?date=${date}`  // ✅ CORRECTED
//       );
//       return res.data.data;
//     } catch (err) {
//       console.error("fetchDailyAttendance Error:", err.response?.data || err.message);
//       return rejectWithValue(err.response?.data?.message || "Failed to load daily attendance");
//     }
//   }
// );

// export const fetchWeeklyTrend = createAsyncThunk(
//   "attendanceDashboard/fetchWeeklyTrend",
//   async ({ startDate, endDate }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/attendance/weekly-trend?startDate=${startDate}&endDate=${endDate}`  // ✅ CORRECTED
//       );
//       return res.data.data;
//     } catch (err) {
//       console.error("fetchWeeklyTrend Error:", err.response?.data || err.message);
//       return rejectWithValue(err.response?.data?.message || "Failed to load weekly trend");
//     }
//   }
// );

// export const fetchMonthlyReport = createAsyncThunk(
//   "attendanceDashboard/fetchMonthlyReport",
//   async ({ month, year }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/attendance/monthly-report?month=${month}&year=${year}`  // ✅ CORRECTED
//       );
//       return res.data.data;
//     } catch (err) {
//       console.error("fetchMonthlyReport Error:", err.response?.data || err.message);
//       return rejectWithValue(err.response?.data?.message || "Failed to load monthly report");
//     }
//   }
// );

// export const markAttendance = createAsyncThunk(
//   "attendanceDashboard/markAttendance",
//   async ({ employeeId, date, status, remarks }, { rejectWithValue }) => {
//     try {
//       const res = await axiosInstance.post(
//         "/api/attendance/mark",  // ✅ CORRECTED
//         { employeeId, date, status, remarks }
//       );
//       return res.data.data;
//     } catch (err) {
//       console.error("markAttendance Error:", err.response?.data || err.message);
//       return rejectWithValue(err.response?.data?.message || "Failed to mark attendance");
//     }
//   }
// );

// const attendanceDashboardSlice = createSlice({
//   name: "attendanceDashboard",
//   initialState: {
//     // Daily View
//     daily: {
//       summary: {
//         totalEmployees: 0,
//         present: 0,
//         absent: 0,
//         late: 0,
//         halfDay: 0,
//         leave: 0,
//         totalWorkHours: 0,
//         averageWorkHours: 0,
//         totalOvertime: 0,
//         attendanceRate: 0
//       },
//       employees: [],
//       loading: false,
//       error: null,
//       lastUpdated: null
//     },
    
//     // Weekly View
//     weekly: {
//       data: [],
//       summary: {},
//       loading: false,
//       error: null,
//       lastUpdated: null
//     },
    
//     // Monthly View
//     monthly: {
//       data: null,
//       loading: false,
//       error: null,
//       lastUpdated: null
//     },
    
//     // Real-time
//     liveUpdates: [],
//     socketConnected: false,
    
//     // Filters
//     filters: {
//       department: "All",
//       status: "All",
//       search: ""
//     }
//   },
  
//   reducers: {
//     // Real-time updates
//     addLiveUpdate: (state, action) => {
//       const update = {
//         ...action.payload,
//         id: Date.now(),
//         timestamp: new Date().toISOString()
//       };
      
//       state.liveUpdates.unshift(update);
      
//       // Keep only last 20 updates
//       if (state.liveUpdates.length > 20) {
//         state.liveUpdates.pop();
//       }
//     },
    
//     // Update employee status in real-time
//     updateEmployeeStatus: (state, action) => {
//       const { employeeId, status, workHours, idleHours, isLate, isHalfDay, checkIn, checkOut } = action.payload;
      
//       const employeeIndex = state.daily.employees.findIndex(
//         emp => emp._id === employeeId || emp.employeeId === employeeId
//       );
      
//       if (employeeIndex !== -1) {
//         const employee = state.daily.employees[employeeIndex];
//         state.daily.employees[employeeIndex] = {
//           ...employee,
//           status: status || employee.status,
//           workHours: workHours !== undefined ? workHours : employee.workHours,
//           idleHours: idleHours !== undefined ? idleHours : employee.idleHours,
//           isLate: isLate !== undefined ? isLate : employee.isLate,
//           isHalfDay: isHalfDay !== undefined ? isHalfDay : employee.isHalfDay,
//           checkIn: checkIn || employee.checkIn,
//           checkOut: checkOut || employee.checkOut,
//           lastUpdated: new Date().toISOString()
//         };
        
//         // Update summary counts if needed
//         if (status) {
//           if (status === 'PRESENT' && employee.status !== 'PRESENT') {
//             state.daily.summary.present = (state.daily.summary.present || 0) + 1;
//             state.daily.summary.absent = Math.max((state.daily.summary.absent || 0) - 1, 0);
//           }
//         }
//       } else if (action.payload.name) {
//         // Add new employee if not found (for punch-in)
//         state.daily.employees.push({
//           _id: employeeId,
//           employeeId: employeeId,
//           name: action.payload.name,
//           department: action.payload.department || 'Unknown',
//           status: status || 'ACTIVE',
//           workHours: workHours || 0,
//           idleHours: idleHours || 0,
//           isLate: isLate || false,
//           isHalfDay: isHalfDay || false,
//           checkIn: checkIn || new Date().toISOString(),
//           checkOut: checkOut || null,
//           lastUpdated: new Date().toISOString(),
//           productivityScore: 0
//         });
        
//         state.daily.summary.totalEmployees = (state.daily.summary.totalEmployees || 0) + 1;
//         state.daily.summary.present = (state.daily.summary.present || 0) + 1;
//       }
//     },
    
//     // Update filters
//     setDepartmentFilter: (state, action) => {
//       state.filters.department = action.payload;
//     },
    
//     setStatusFilter: (state, action) => {
//       state.filters.status = action.payload;
//     },
    
//     setSearchFilter: (state, action) => {
//       state.filters.search = action.payload;
//     },
    
//     // Clear filters
//     clearFilters: (state) => {
//       state.filters = {
//         department: "All",
//         status: "All",
//         search: ""
//       };
//     },
    
//     // Clear live updates
//     clearLiveUpdates: (state) => {
//       state.liveUpdates = [];
//     },
    
//     // Socket connection status
//     setSocketConnected: (state, action) => {
//       state.socketConnected = action.payload;
//     },
    
//     // Manual update for testing
//     setTestData: (state) => {
//       state.daily.summary = {
//         totalEmployees: 50,
//         present: 35,
//         absent: 10,
//         late: 3,
//         halfDay: 2,
//         leave: 0,
//         totalWorkHours: 280.5,
//         averageWorkHours: 8.2,
//         totalOvertime: 12.5,
//         attendanceRate: 70
//       };
      
//       state.daily.employees = [
//         {
//           _id: "1",
//           employeeId: "EMP001",
//           name: "John Doe",
//           department: "Engineering",
//           status: "PRESENT",
//           checkIn: "2024-01-12T09:15:00.000Z",
//           checkOut: "2024-01-12T18:30:00.000Z",
//           workHours: 8.5,
//           idleHours: 0.5,
//           isLate: false,
//           isHalfDay: false,
//           overtimeHours: 0.5,
//           productivityScore: 85,
//           lastUpdated: new Date().toISOString()
//         },
//         {
//           _id: "2",
//           employeeId: "EMP002",
//           name: "Jane Smith",
//           department: "Marketing",
//           status: "LATE",
//           checkIn: "2024-01-12T10:45:00.000Z",
//           checkOut: null,
//           workHours: 0,
//           idleHours: 0,
//           isLate: true,
//           isHalfDay: false,
//           overtimeHours: 0,
//           productivityScore: 60,
//           lastUpdated: new Date().toISOString()
//         },
//         {
//           _id: "3",
//           employeeId: "EMP003",
//           name: "Mike Johnson",
//           department: "Sales",
//           status: "ABSENT",
//           checkIn: null,
//           checkOut: null,
//           workHours: 0,
//           idleHours: 0,
//           isLate: false,
//           isHalfDay: false,
//           overtimeHours: 0,
//           productivityScore: 0,
//           lastUpdated: new Date().toISOString()
//         }
//       ];
//     }
//   },
  
//   extraReducers: (builder) => {
//     // Daily attendance
//     builder
//       .addCase(fetchDailyAttendance.pending, (state) => {
//         state.daily.loading = true;
//         state.daily.error = null;
//       })
//       .addCase(fetchDailyAttendance.fulfilled, (state, action) => {
//         state.daily.loading = false;
//         state.daily.error = null;
//         state.daily.summary = action.payload?.summary || {};
//         state.daily.employees = action.payload?.employees || [];
//         state.daily.lastUpdated = new Date().toISOString();
        
//         // If no data from API, use test data
//         if (!action.payload?.employees || action.payload.employees.length === 0) {
//           console.log("No data from API, using test data");
//           state.daily.summary = {
//             totalEmployees: 50,
//             present: 35,
//             absent: 10,
//             late: 3,
//             halfDay: 2,
//             leave: 0,
//             totalWorkHours: 280.5,
//             averageWorkHours: 8.2,
//             totalOvertime: 12.5,
//             attendanceRate: 70
//           };
          
//           state.daily.employees = [
//             {
//               _id: "1",
//               employeeId: "EMP001",
//               name: "Test User 1",
//               department: "IT",
//               status: "PRESENT",
//               checkIn: new Date().toISOString(),
//               workHours: 8.5,
//               idleHours: 0.5,
//               isLate: false,
//               isHalfDay: false,
//               overtimeHours: 0.5,
//               productivityScore: 85
//             },
//             {
//               _id: "2",
//               employeeId: "EMP002",
//               name: "Test User 2",
//               department: "HR",
//               status: "ABSENT",
//               checkIn: null,
//               workHours: 0,
//               idleHours: 0,
//               isLate: false,
//               isHalfDay: false,
//               overtimeHours: 0,
//               productivityScore: 0
//             }
//           ];
//         }
//       })
//       .addCase(fetchDailyAttendance.rejected, (state, action) => {
//         state.daily.loading = false;
//         state.daily.error = action.payload;
//         state.daily.lastUpdated = new Date().toISOString();
        
//         // Fallback to test data on error
//         console.log("API failed, using test data");
//         state.daily.summary = {
//           totalEmployees: 50,
//           present: 35,
//           absent: 10,
//           late: 3,
//           halfDay: 2,
//           leave: 0,
//           totalWorkHours: 280.5,
//           averageWorkHours: 8.2,
//           totalOvertime: 12.5,
//           attendanceRate: 70
//         };
        
//         state.daily.employees = [
//           {
//             _id: "1",
//             employeeId: "EMP001",
//             name: "Fallback User 1",
//             department: "IT",
//             status: "PRESENT",
//             checkIn: new Date().toISOString(),
//             workHours: 8.5,
//             idleHours: 0.5,
//             isLate: false,
//             isHalfDay: false,
//             overtimeHours: 0.5,
//             productivityScore: 85
//           }
//         ];
//       })
      
//       // Weekly trend
//       .addCase(fetchWeeklyTrend.pending, (state) => {
//         state.weekly.loading = true;
//         state.weekly.error = null;
//       })
//       .addCase(fetchWeeklyTrend.fulfilled, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.data = action.payload?.summary || [];
//         state.weekly.summary = action.payload || {};
//         state.weekly.lastUpdated = new Date().toISOString();
        
//         // Test data if API returns empty
//         if (!action.payload?.summary || action.payload.summary.length === 0) {
//           state.weekly.data = [
//             { date: "2024-01-08", day: "Mon", present: 45, late: 2, absent: 5, total: 50, attendanceRate: 90 },
//             { date: "2024-01-09", day: "Tue", present: 48, late: 1, absent: 1, total: 50, attendanceRate: 96 },
//             { date: "2024-01-10", day: "Wed", present: 47, late: 3, absent: 0, total: 50, attendanceRate: 94 },
//             { date: "2024-01-11", day: "Thu", present: 46, late: 2, absent: 2, total: 50, attendanceRate: 92 },
//             { date: "2024-01-12", day: "Fri", present: 35, late: 3, absent: 12, total: 50, attendanceRate: 70 }
//           ];
//         }
//       })
//       .addCase(fetchWeeklyTrend.rejected, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.error = action.payload;
//         state.weekly.lastUpdated = new Date().toISOString();
        
//         // Fallback test data
//         state.weekly.data = [
//           { date: "2024-01-08", day: "Mon", present: 45, late: 2, absent: 5, total: 50, attendanceRate: 90 },
//           { date: "2024-01-09", day: "Tue", present: 48, late: 1, absent: 1, total: 50, attendanceRate: 96 },
//           { date: "2024-01-10", day: "Wed", present: 47, late: 3, absent: 0, total: 50, attendanceRate: 94 }
//         ];
//       })
      
//       // Monthly report
//       .addCase(fetchMonthlyReport.pending, (state) => {
//         state.monthly.loading = true;
//         state.monthly.error = null;
//       })
//       .addCase(fetchMonthlyReport.fulfilled, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.data = action.payload || {};
//         state.monthly.lastUpdated = new Date().toISOString();
        
//         // Test data if empty
//         if (!action.payload) {
//           state.monthly.data = {
//             month: new Date().getMonth() + 1,
//             year: new Date().getFullYear(),
//             workingDays: 22,
//             totalEmployees: 50,
//             summary: {
//               totalPresent: 850,
//               totalLate: 45,
//               totalHalfDay: 20,
//               averageAttendance: 92.5
//             },
//             departmentWise: [
//               { department: "Engineering", attendanceRate: 95, averageHours: 8.5 },
//               { department: "Marketing", attendanceRate: 88, averageHours: 7.8 },
//               { department: "Sales", attendanceRate: 85, averageHours: 8.0 },
//               { department: "HR", attendanceRate: 92, averageHours: 8.2 }
//             ]
//           };
//         }
//       })
//       .addCase(fetchMonthlyReport.rejected, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.error = action.payload;
//         state.monthly.lastUpdated = new Date().toISOString();
        
//         // Fallback test data
//         state.monthly.data = {
//           month: new Date().getMonth() + 1,
//           year: new Date().getFullYear(),
//           summary: {
//             totalPresent: 850,
//             totalLate: 45,
//             totalHalfDay: 20,
//             averageAttendance: 92.5
//           }
//         };
//       })
      
//       // Mark attendance
//       .addCase(markAttendance.fulfilled, (state, action) => {
//         // Update employee in daily list
//         const updatedEmployee = action.payload;
//         const index = state.daily.employees.findIndex(
//           emp => emp._id === updatedEmployee._id || emp.employeeId === updatedEmployee.employeeId
//         );
        
//         if (index !== -1) {
//           const oldStatus = state.daily.employees[index].status;
//           state.daily.employees[index] = {
//             ...state.daily.employees[index],
//             status: updatedEmployee.status?.toUpperCase() || state.daily.employees[index].status,
//             isLate: updatedEmployee.isLate || false,
//             isHalfDay: updatedEmployee.isHalfDay || false,
//             isManual: true,
//             lastUpdated: new Date().toISOString()
//           };
          
//           // Update summary counts
//           const newStatus = state.daily.employees[index].status;
//           if (oldStatus !== newStatus) {
//             if (oldStatus === 'PRESENT' || oldStatus === 'ACTIVE') {
//               state.daily.summary.present = Math.max((state.daily.summary.present || 1) - 1, 0);
//             }
//             if (oldStatus === 'ABSENT') {
//               state.daily.summary.absent = Math.max((state.daily.summary.absent || 1) - 1, 0);
//             }
//             if (oldStatus === 'LEAVE') {
//               state.daily.summary.leave = Math.max((state.daily.summary.leave || 1) - 1, 0);
//             }
            
//             if (newStatus === 'PRESENT') {
//               state.daily.summary.present = (state.daily.summary.present || 0) + 1;
//             }
//             if (newStatus === 'ABSENT') {
//               state.daily.summary.absent = (state.daily.summary.absent || 0) + 1;
//             }
//             if (newStatus === 'LEAVE') {
//               state.daily.summary.leave = (state.daily.summary.leave || 0) + 1;
//             }
//           }
//         }
//       });
//   }
// });

// // Export actions
// export const {
//   addLiveUpdate,
//   updateEmployeeStatus,
//   setDepartmentFilter,
//   setStatusFilter,
//   setSearchFilter,
//   clearFilters,
//   clearLiveUpdates,
//   setSocketConnected,
//   setTestData
// } = attendanceDashboardSlice.actions;

// // Export reducer
// export default attendanceDashboardSlice.reducer; 


// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&****************************************************************************



// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axiosInstance from "../../services/axiosInstance";

// /* =====================================================
//    ASYNC THUNKS
// ===================================================== */

// // 📅 Daily Attendance (Admin Dashboard)
// export const fetchDailyAttendance = createAsyncThunk(
//   "attendanceDashboard/fetchDaily",
//   async (date, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(`/attendance-dashboard/daily?date=${date}`);
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// // 📊 Weekly Trend
// export const fetchWeeklyTrend = createAsyncThunk(
//   "attendanceDashboard/fetchWeekly",
//   async ({ startDate, endDate }, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(
//         `/attendance-dashboard/weekly-trend?start=${startDate}&end=${endDate}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// // 📈 Monthly Report
// export const fetchMonthlyReport = createAsyncThunk(
//   "attendanceDashboard/fetchMonthly",
//   async ({ month, year }, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(
//         `/attendance-dashboard/monthly-report?month=${month}&year=${year}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// // 🧑‍💼 Admin manual mark
// export const markAttendance = createAsyncThunk(
//   "attendanceDashboard/markAttendance",
//   async (payload, { rejectWithValue }) => {
//     try {
//       const res = await axios.post(
//         `/attendance-dashboard/mark`,
//         payload
//       );
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// /* =====================================================
//    SLICE
// ===================================================== */

// const attendanceDashboardSlice = createSlice({
//   name: "attendanceDashboard",

//   initialState: {
//     // DATA
//     daily: {
//       loading: false,
//       date: null,
//       summary: null,
//       employees: [],
//       error: null
//     },

//     weekly: {
//       loading: false,
//       data: [],
//       error: null
//     },

//     monthly: {
//       loading: false,
//       data: null,
//       error: null
//     },

//     // LIVE SOCKET DATA
//     liveUpdates: [],
//     socketConnected: false,

//     // FILTERS
//     filters: {
//       department: "All",
//       status: "All",
//       search: ""
//     }
//   },

//   reducers: {
//     /* ======================
//        LIVE SOCKET ACTIONS
//     ====================== */

//     addLiveUpdate: (state, action) => {
//       state.liveUpdates.unshift(action.payload);
//       if (state.liveUpdates.length > 20) {
//         state.liveUpdates.pop();
//       }
//     },

//     updateEmployeeStatus: (state, action) => {
//       const {
//         employeeId,
//         status,
//         checkIn,
//         checkOut,
//         workHours,
//         overtimeHours
//       } = action.payload;

//       const emp = state.daily.employees.find(
//         (e) => e._id === employeeId
//       );

//       if (emp) {
//         if (status) emp.status = status;
//         if (checkIn) emp.checkIn = checkIn;
//         if (checkOut) emp.checkOut = checkOut;
//         if (workHours !== undefined) emp.workHours = workHours;
//         if (overtimeHours !== undefined)
//           emp.overtimeHours = overtimeHours;
//       }
//     },

//     setSocketConnected: (state, action) => {
//       state.socketConnected = action.payload;
//     },

//     /* ======================
//        FILTERS
//     ====================== */

//     setDepartmentFilter: (state, action) => {
//       state.filters.department = action.payload;
//     },

//     setStatusFilter: (state, action) => {
//       state.filters.status = action.payload;
//     },

//     setSearchFilter: (state, action) => {
//       state.filters.search = action.payload;
//     },

//     clearLiveUpdates: (state) => {
//       state.liveUpdates = [];
//     }
//   },

//   extraReducers: (builder) => {
//     builder

//       /* ======================
//          DAILY
//       ====================== */
//       .addCase(fetchDailyAttendance.pending, (state) => {
//         state.daily.loading = true;
//       })
//       .addCase(fetchDailyAttendance.fulfilled, (state, action) => {
//         state.daily.loading = false;
//         state.daily.date = action.payload.date;
//         state.daily.summary = action.payload.summary;
//         state.daily.employees = action.payload.employees;
//       })
//       .addCase(fetchDailyAttendance.rejected, (state, action) => {
//         state.daily.loading = false;
//         state.daily.error = action.payload;
//       })

//       /* ======================
//          WEEKLY
//       ====================== */
//       .addCase(fetchWeeklyTrend.pending, (state) => {
//         state.weekly.loading = true;
//       })
//       .addCase(fetchWeeklyTrend.fulfilled, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.data = action.payload;
//       })
//       .addCase(fetchWeeklyTrend.rejected, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.error = action.payload;
//       })

//       /* ======================
//          MONTHLY
//       ====================== */
//       .addCase(fetchMonthlyReport.pending, (state) => {
//         state.monthly.loading = true;
//       })
//       .addCase(fetchMonthlyReport.fulfilled, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.data = action.payload;
//       })
//       .addCase(fetchMonthlyReport.rejected, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.error = action.payload;
//       });
//   }
// });

// /* =====================================================
//    EXPORTS
// ===================================================== */

// export const {
//   addLiveUpdate,
//   updateEmployeeStatus,
//   setSocketConnected,
//   setDepartmentFilter,
//   setStatusFilter,
//   setSearchFilter,
//   clearLiveUpdates
// } = attendanceDashboardSlice.actions;

// export default attendanceDashboardSlice.reducer;



// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axios from "../../services/axiosInstance"; // <-- BUS YAHI CHANGE KAREIN

// /* =====================================================
//    ASYNC THUNKS
// ===================================================== */

// // 📅 Daily Attendance (Admin Dashboard)
// export const fetchDailyAttendance = createAsyncThunk(
//   "attendanceDashboard/fetchDaily",
//   async (date, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(`/attendance-dashboard/daily?date=${date}`);
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// // 📊 Weekly Trend
// export const fetchWeeklyTrend = createAsyncThunk(
//   "attendanceDashboard/fetchWeekly",
//   async ({ startDate, endDate }, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(
//         `/attendance-dashboard/weekly-trend?start=${startDate}&end=${endDate}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// // 📈 Monthly Report
// export const fetchMonthlyReport = createAsyncThunk(
//   "attendanceDashboard/fetchMonthly",
//   async ({ month, year }, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(
//         `/attendance-dashboard/monthly-report?month=${month}&year=${year}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// // 🧑‍💼 Admin manual mark
// export const markAttendance = createAsyncThunk(
//   "attendanceDashboard/markAttendance",
//   async (payload, { rejectWithValue }) => {
//     try {
//       const res = await axios.post(
//         `/attendance-dashboard/mark`,
//         payload
//       );
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed");
//     }
//   }
// );

// /* =====================================================
//    SLICE
// ===================================================== */

// const attendanceDashboardSlice = createSlice({
//   name: "attendanceDashboard",

//   initialState: {
//     // DATA
//     daily: {
//       loading: false,
//       date: null,
//       summary: null,
//       employees: [],
//       error: null
//     },

//     weekly: {
//       loading: false,
//       data: [],
//       error: null
//     },

//     monthly: {
//       loading: false,
//       data: null,
//       error: null
//     },

//     // LIVE SOCKET DATA
//     liveUpdates: [],
//     socketConnected: false,

//     // FILTERS
//     filters: {
//       department: "All",
//       status: "All",
//       search: ""
//     }
//   },

//   reducers: {
//     /* ======================
//        LIVE SOCKET ACTIONS
//     ====================== */

//     addLiveUpdate: (state, action) => {
//       state.liveUpdates.unshift(action.payload);
//       if (state.liveUpdates.length > 20) {
//         state.liveUpdates.pop();
//       }
//     },

//     updateEmployeeStatus: (state, action) => {
//       const {
//         employeeId,
//         status,
//         checkIn,
//         checkOut,
//         workHours,
//         overtimeHours
//       } = action.payload;

//       const emp = state.daily.employees.find(
//         (e) => e._id === employeeId
//       );

//       if (emp) {
//         if (status) emp.status = status;
//         if (checkIn) emp.checkIn = checkIn;
//         if (checkOut) emp.checkOut = checkOut;
//         if (workHours !== undefined) emp.workHours = workHours;
//         if (overtimeHours !== undefined)
//           emp.overtimeHours = overtimeHours;
//       }
//     },

//     setSocketConnected: (state, action) => {
//       state.socketConnected = action.payload;
//     },

//     /* ======================
//        FILTERS
//     ====================== */

//     setDepartmentFilter: (state, action) => {
//       state.filters.department = action.payload;
//     },

//     setStatusFilter: (state, action) => {
//       state.filters.status = action.payload;
//     },

//     setSearchFilter: (state, action) => {
//       state.filters.search = action.payload;
//     },

//     clearLiveUpdates: (state) => {
//       state.liveUpdates = [];
//     }
//   },

//   extraReducers: (builder) => {
//     builder

//       /* ======================
//          DAILY
//       ====================== */
//       .addCase(fetchDailyAttendance.pending, (state) => {
//         state.daily.loading = true;
//       })
//       .addCase(fetchDailyAttendance.fulfilled, (state, action) => {
//         state.daily.loading = false;
//         state.daily.date = action.payload.date;
//         state.daily.summary = action.payload.summary;
//         state.daily.employees = action.payload.employees;
//       })
//       .addCase(fetchDailyAttendance.rejected, (state, action) => {
//         state.daily.loading = false;
//         state.daily.error = action.payload;
//       })

//       /* ======================
//          WEEKLY
//       ====================== */
//       .addCase(fetchWeeklyTrend.pending, (state) => {
//         state.weekly.loading = true;
//       })
//       .addCase(fetchWeeklyTrend.fulfilled, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.data = action.payload;
//       })
//       .addCase(fetchWeeklyTrend.rejected, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.error = action.payload;
//       })

//       /* ======================
//          MONTHLY
//       ====================== */
//       .addCase(fetchMonthlyReport.pending, (state) => {
//         state.monthly.loading = true;
//       })
//       .addCase(fetchMonthlyReport.fulfilled, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.data = action.payload;
//       })
//       .addCase(fetchMonthlyReport.rejected, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.error = action.payload;
//       });
//   }
// });

// /* =====================================================
//    EXPORTS
// ===================================================== */

// export const {
//   addLiveUpdate,
//   updateEmployeeStatus,
//   setSocketConnected,
//   setDepartmentFilter,
//   setStatusFilter,
//   setSearchFilter,
//   clearLiveUpdates
// } = attendanceDashboardSlice.actions;

// export default attendanceDashboardSlice.reducer;



// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axios from "../../services/axiosInstance";

// /* =====================================================
//    ASYNC THUNKS
// ===================================================== */

// // 📅 Daily Attendance (Admin Dashboard)
// export const fetchDailyAttendance = createAsyncThunk(
//   "attendanceDashboard/fetchDaily",
//   async (date, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(`/attendance/attendance-dashboard/daily?date=${date}`);
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to fetch daily attendance");
//     }
//   }
// );

// // 📊 Weekly Trend
// export const fetchWeeklyTrend = createAsyncThunk(
//   "attendanceDashboard/fetchWeekly",
//   async ({ startDate, endDate }, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(
//         `/attendance/attendance-dashboard/weekly-trend?start=${startDate}&end=${endDate}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to fetch weekly trend");
//     }
//   }
// );

// // 📈 Monthly Report
// export const fetchMonthlyReport = createAsyncThunk(
//   "attendanceDashboard/fetchMonthly",
//   async ({ month, year }, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(
//         `/attendance/attendance-dashboard/monthly-report?month=${month}&year=${year}`
//       );
//       return res.data.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to fetch monthly report");
//     }
//   }
// );

// // 🧑‍💼 Admin manual mark
// export const markAttendance = createAsyncThunk(
//   "attendanceDashboard/markAttendance",
//   async (payload, { rejectWithValue }) => {
//     try {
//       const res = await axios.post(
//         `/attendance/attendance-dashboard/mark`,
//         payload
//       );
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data?.message || "Failed to mark attendance");
//     }
//   }
// );

// /* =====================================================
//    SLICE
// ===================================================== */

// const attendanceDashboardSlice = createSlice({
//   name: "attendanceDashboard",

//   initialState: {
//     // DATA
//     daily: {
//       loading: false,
//       date: null,
//       summary: null,
//       employees: [],
//       error: null
//     },

//     weekly: {
//       loading: false,
//       data: [],
//       error: null
//     },

//     monthly: {
//       loading: false,
//       data: null,
//       error: null
//     },

//     // LIVE SOCKET DATA
//     liveUpdates: [],
//     socketConnected: false,

//     // FILTERS
//     filters: {
//       department: "All",
//       status: "All",
//       search: ""
//     }
//   },

//   reducers: {
//     /* ======================
//        LIVE SOCKET ACTIONS
//     ====================== */

//     addLiveUpdate: (state, action) => {
//       // नया अपडेट सबसे ऊपर जोड़ें
//       state.liveUpdates.unshift({
//         ...action.payload,
//         id: Date.now() // यूनिक आईडी जोड़ें
//       });
      
//       // सिर्फ 20 ही रखें
//       if (state.liveUpdates.length > 20) {
//         state.liveUpdates = state.liveUpdates.slice(0, 20);
//       }
//     },

//     updateEmployeeStatus: (state, action) => {
//       const {
//         employeeId,
//         name,
//         email,
//         department,
//         designation,
//         profilePicture,
//         status,
//         checkIn,
//         checkOut,
//         workHours,
//         overtimeHours,
//         idleHours,
//         isLate,
//         lateMinutes,
//         isHalfDay,
//         halfDayType
//       } = action.payload;

//       const empIndex = state.daily.employees.findIndex(
//         (e) => e._id === employeeId
//       );

//       if (empIndex !== -1) {
//         // पुराने स्टेटस को स्टोर करें
//         const oldEmp = state.daily.employees[empIndex];
//         const oldStatus = oldEmp.status;
//         const oldIsLate = oldEmp.isLate;
//         const oldIsHalfDay = oldEmp.isHalfDay;

//         // एम्पलॉयी डेटा अपडेट करें
//         const updatedEmp = {
//           ...oldEmp,
//           status: status || oldEmp.status,
//           checkIn: checkIn !== undefined ? checkIn : oldEmp.checkIn,
//           checkOut: checkOut !== undefined ? checkOut : oldEmp.checkOut,
//           workHours: workHours !== undefined ? workHours : oldEmp.workHours,
//           overtimeHours: overtimeHours !== undefined ? overtimeHours : oldEmp.overtimeHours,
//           idleHours: idleHours !== undefined ? idleHours : oldEmp.idleHours,
//           isLate: isLate !== undefined ? isLate : oldEmp.isLate,
//           lateMinutes: lateMinutes !== undefined ? lateMinutes : oldEmp.lateMinutes,
//           isHalfDay: isHalfDay !== undefined ? isHalfDay : oldEmp.isHalfDay,
//           halfDayType: halfDayType !== undefined ? halfDayType : oldEmp.halfDayType
//         };

//         state.daily.employees[empIndex] = updatedEmp;

//         // सारांश अपडेट करें (यदि सारांश मौजूद है)
//         if (state.daily.summary) {
//           // स्टेटस अपडेट
//           if (status && oldStatus !== status) {
//             // पुराने स्टेटस को कम करें
//             if (oldStatus === 'PRESENT') state.daily.summary.present = Math.max(0, state.daily.summary.present - 1);
//             else if (oldStatus === 'ACTIVE') state.daily.summary.active = Math.max(0, state.daily.summary.active - 1);
//             else if (oldStatus === 'ABSENT') state.daily.summary.absent = Math.max(0, state.daily.summary.absent - 1);
//             else if (oldStatus === 'LEAVE') state.daily.summary.leave = Math.max(0, state.daily.summary.leave - 1);
            
//             // नए स्टेटस को बढ़ाएं
//             if (status === 'PRESENT') state.daily.summary.present = (state.daily.summary.present || 0) + 1;
//             else if (status === 'ACTIVE') state.daily.summary.active = (state.daily.summary.active || 0) + 1;
//             else if (status === 'ABSENT') state.daily.summary.absent = (state.daily.summary.absent || 0) + 1;
//             else if (status === 'LEAVE') state.daily.summary.leave = (state.daily.summary.leave || 0) + 1;
//           }

//           // लेट अपडेट
//           if (isLate !== undefined && oldIsLate !== isLate) {
//             if (isLate) state.daily.summary.late = (state.daily.summary.late || 0) + 1;
//             else if (!isLate && oldIsLate) state.daily.summary.late = Math.max(0, (state.daily.summary.late || 0) - 1);
//           }

//           // हाफ-डे अपडेट
//           if (isHalfDay !== undefined && oldIsHalfDay !== isHalfDay) {
//             if (isHalfDay) state.daily.summary.halfDay = (state.daily.summary.halfDay || 0) + 1;
//             else if (!isHalfDay && oldIsHalfDay) state.daily.summary.halfDay = Math.max(0, (state.daily.summary.halfDay || 0) - 1);
//           }
//         }
//       } else if (name && email && department) {
//         // नया एम्पलॉयी जोड़ें (यदि मौजूद नहीं है)
//         const newEmployee = {
//           _id: employeeId,
//           employeeId: employeeId,
//           name,
//           email,
//           department,
//           designation: designation || "",
//           profilePicture: profilePicture || "",
//           status: status || "ACTIVE",
//           checkIn: checkIn || null,
//           checkOut: checkOut || null,
//           workHours: workHours || 0,
//           idleHours: idleHours || 0,
//           overtimeHours: overtimeHours || 0,
//           isLate: isLate || false,
//           lateMinutes: lateMinutes || 0,
//           isHalfDay: isHalfDay || false,
//           halfDayType: halfDayType || null
//         };

//         state.daily.employees.push(newEmployee);

//         // सारांश अपडेट
//         if (state.daily.summary) {
//           state.daily.summary.totalEmployees = (state.daily.summary.totalEmployees || 0) + 1;
          
//           if (status === 'PRESENT') state.daily.summary.present = (state.daily.summary.present || 0) + 1;
//           else if (status === 'ACTIVE') state.daily.summary.active = (state.daily.summary.active || 0) + 1;
//           else if (status === 'ABSENT') state.daily.summary.absent = (state.daily.summary.absent || 0) + 1;
//           else if (status === 'LEAVE') state.daily.summary.leave = (state.daily.summary.leave || 0) + 1;
          
//           if (isLate) state.daily.summary.late = (state.daily.summary.late || 0) + 1;
//           if (isHalfDay) state.daily.summary.halfDay = (state.daily.summary.halfDay || 0) + 1;
//         }
//       }
//     },

//     // नया: पूरी एम्पलॉयी डेटा अपडेट करें
//     refreshEmployeeData: (state, action) => {
//       const { employeeId, data } = action.payload;
//       const empIndex = state.daily.employees.findIndex(e => e._id === employeeId);
      
//       if (empIndex !== -1) {
//         // मर्ज करें: नया डेटा + पुराना डेटा
//         state.daily.employees[empIndex] = {
//           ...state.daily.employees[empIndex],
//           ...data
//         };
//       } else if (data && data._id) {
//         // नया एम्पलॉयी जोड़ें
//         state.daily.employees.push(data);
//       }
//     },

//     setSocketConnected: (state, action) => {
//       state.socketConnected = action.payload;
//     },

//     /* ======================
//        FILTERS
//     ====================== */

//     setDepartmentFilter: (state, action) => {
//       state.filters.department = action.payload;
//     },

//     setStatusFilter: (state, action) => {
//       state.filters.status = action.payload;
//     },

//     setSearchFilter: (state, action) => {
//       state.filters.search = action.payload;
//     },

//     clearLiveUpdates: (state) => {
//       state.liveUpdates = [];
//     },

//     // नया: सभी फिल्टर्स रीसेट करें
//     resetFilters: (state) => {
//       state.filters = {
//         department: "All",
//         status: "All",
//         search: ""
//       };
//     }
//   },

//   extraReducers: (builder) => {
//     builder
//       /* ======================
//          DAILY
//       ====================== */
//       .addCase(fetchDailyAttendance.pending, (state) => {
//         state.daily.loading = true;
//         state.daily.error = null;
//       })
//       .addCase(fetchDailyAttendance.fulfilled, (state, action) => {
//         state.daily.loading = false;
//         state.daily.date = action.payload.date;
//         state.daily.summary = action.payload.summary;
//         state.daily.employees = action.payload.employees || [];
//       })
//       .addCase(fetchDailyAttendance.rejected, (state, action) => {
//         state.daily.loading = false;
//         state.daily.error = action.payload || "Failed to load daily attendance";
//       })

//       /* ======================
//          WEEKLY
//       ====================== */
//       .addCase(fetchWeeklyTrend.pending, (state) => {
//         state.weekly.loading = true;
//         state.weekly.error = null;
//       })
//       .addCase(fetchWeeklyTrend.fulfilled, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.data = action.payload || [];
//       })
//       .addCase(fetchWeeklyTrend.rejected, (state, action) => {
//         state.weekly.loading = false;
//         state.weekly.error = action.payload || "Failed to load weekly trend";
//       })

//       /* ======================
//          MONTHLY
//       ====================== */
//       .addCase(fetchMonthlyReport.pending, (state) => {
//         state.monthly.loading = true;
//         state.monthly.error = null;
//       })
//       .addCase(fetchMonthlyReport.fulfilled, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.data = action.payload;
//       })
//       .addCase(fetchMonthlyReport.rejected, (state, action) => {
//         state.monthly.loading = false;
//         state.monthly.error = action.payload || "Failed to load monthly report";
//       })

//       /* ======================
//          MARK ATTENDANCE
//       ====================== */
//       .addCase(markAttendance.pending, (state) => {
//         // Optional: लोडिंग स्टेट
//       })
//       .addCase(markAttendance.fulfilled, (state, action) => {
//         // मैन्युअल मार्क के बाद डेटा रिफ्रेश करें
//         if (state.daily.date) {
//           // बैकग्राउंड में डेटा फिर से लोड करें
//           // वास्तविक कार्यान्वयन में, आप यहां fetchDailyAttendance को कॉल कर सकते हैं
//         }
//       })
//       .addCase(markAttendance.rejected, (state, action) => {
//         // त्रुटि हैंडलिंग
//         console.error("Failed to mark attendance:", action.payload);
//       });
//   }
// });

// /* =====================================================
//    EXPORTS
// ===================================================== */

// export const {
//   addLiveUpdate,
//   updateEmployeeStatus,
//   refreshEmployeeData,
//   setSocketConnected,
//   setDepartmentFilter,
//   setStatusFilter,
//   setSearchFilter,
//   clearLiveUpdates,
//   resetFilters
// } = attendanceDashboardSlice.actions;

// export default attendanceDashboardSlice.reducer;



import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../services/axiosInstance";

/* =====================================================
   ASYNC THUNKS
===================================================== */

// 📅 Daily Attendance (Admin Dashboard)
export const fetchDailyAttendance = createAsyncThunk(
  "attendanceDashboard/fetchDaily",
  async (date, { rejectWithValue }) => {
    try {
      const res = await axios.get(`/api/attendance/attendance-dashboard/daily?date=${date}`);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed");
    }
  }
);

// 📊 Weekly Trend
export const fetchWeeklyTrend = createAsyncThunk(
  "attendanceDashboard/fetchWeekly",
  async ({ startDate, endDate }, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `/api/attendance/attendance-dashboard/weekly-trend?start=${startDate}&end=${endDate}`
      );
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed");
    }
  }
);

// 📈 Monthly Report
export const fetchMonthlyReport = createAsyncThunk(
  "attendanceDashboard/fetchMonthly",
  async ({ month, year }, { rejectWithValue }) => {
    try {
      const res = await axios.get(
        `/api/attendance/attendance-dashboard/monthly-report?month=${month}&year=${year}`
      );
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed");
    }
  }
);

// 🧑‍💼 Admin manual mark
export const markAttendance = createAsyncThunk(
  "attendanceDashboard/markAttendance",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post(
        `/api/attendance/attendance-dashboard/mark`,
        payload
      );
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed");
    }
  }
);

/* =====================================================
   SLICE
===================================================== */

const attendanceDashboardSlice = createSlice({
  name: "attendanceDashboard",

  initialState: {
    // DATA
    daily: {
      loading: false,
      date: null,
      summary: null,
      employees: [],
      error: null
    },

    weekly: {
      loading: false,
      data: [],
      error: null
    },

    monthly: {
      loading: false,
      data: null,
      error: null
    },

    // LIVE SOCKET DATA
    liveUpdates: [],
    socketConnected: false,

    // FILTERS
    filters: {
      department: "All",
      status: "All",
      search: ""
    }
  },

  reducers: {
    /* ======================
       LIVE SOCKET ACTIONS
    ====================== */

    addLiveUpdate: (state, action) => {
      state.liveUpdates.unshift(action.payload);
      if (state.liveUpdates.length > 20) {
        state.liveUpdates.pop();
      }
    },

    updateEmployeeStatus: (state, action) => {
      const {
        employeeId,
        status,
        checkIn,
        checkOut,
        workHours,
        overtimeHours
      } = action.payload;

      const emp = state.daily.employees.find(
        (e) => e._id === employeeId
      );

      if (emp) {
        if (status) emp.status = status;
        if (checkIn) emp.checkIn = checkIn;
        if (checkOut) emp.checkOut = checkOut;
        if (workHours !== undefined) emp.workHours = workHours;
        if (overtimeHours !== undefined)
          emp.overtimeHours = overtimeHours;
      }
    },

    setSocketConnected: (state, action) => {
      state.socketConnected = action.payload;
    },

    /* ======================
       FILTERS
    ====================== */

    setDepartmentFilter: (state, action) => {
      state.filters.department = action.payload;
    },

    setStatusFilter: (state, action) => {
      state.filters.status = action.payload;
    },

    setSearchFilter: (state, action) => {
      state.filters.search = action.payload;
    },

    clearLiveUpdates: (state) => {
      state.liveUpdates = [];
    }
  },

  extraReducers: (builder) => {
    builder

      /* ======================
         DAILY
      ====================== */
      .addCase(fetchDailyAttendance.pending, (state) => {
        state.daily.loading = true;
      })
      .addCase(fetchDailyAttendance.fulfilled, (state, action) => {
        state.daily.loading = false;
        state.daily.date = action.payload.date;
        state.daily.summary = action.payload.summary;
        state.daily.employees = action.payload.employees;
      })
      .addCase(fetchDailyAttendance.rejected, (state, action) => {
        state.daily.loading = false;
        state.daily.error = action.payload;
      })

      /* ======================
         WEEKLY
      ====================== */
      .addCase(fetchWeeklyTrend.pending, (state) => {
        state.weekly.loading = true;
      })
      .addCase(fetchWeeklyTrend.fulfilled, (state, action) => {
        state.weekly.loading = false;
        state.weekly.data = action.payload;
      })
      .addCase(fetchWeeklyTrend.rejected, (state, action) => {
        state.weekly.loading = false;
        state.weekly.error = action.payload;
      })

      /* ======================
         MONTHLY
      ====================== */
      .addCase(fetchMonthlyReport.pending, (state) => {
        state.monthly.loading = true;
      })
      .addCase(fetchMonthlyReport.fulfilled, (state, action) => {
        state.monthly.loading = false;
        state.monthly.data = action.payload;
      })
      .addCase(fetchMonthlyReport.rejected, (state, action) => {
        state.monthly.loading = false;
        state.monthly.error = action.payload;
      });
  }
});

/* =====================================================
   EXPORTS
===================================================== */

export const {
  addLiveUpdate,
  updateEmployeeStatus,
  setSocketConnected,
  setDepartmentFilter,
  setStatusFilter,
  setSearchFilter,
  clearLiveUpdates
} = attendanceDashboardSlice.actions;

export default attendanceDashboardSlice.reducer;