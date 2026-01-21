// // routes/adminOnboardingRoutes.js
// const express = require('express');
// const router = express.Router();
// const adminOnboardingController = require('../controllers/adminOnboardingController');

// // ✅ Get all pending registrations
// router.get('/pending-registrations', adminOnboardingController.getPendingRegistrations);

// // ✅ Complete employee onboarding
// router.patch('/complete-onboarding/:employeeId', adminOnboardingController.completeEmployeeOnboarding);

// // ✅ Delete pending registration
// router.delete('/pending-registration/:employeeId', adminOnboardingController.deletePendingRegistration);

// // ✅ Get single user details
// router.get('/user/:employeeId', adminOnboardingController.getUserDetails);

// // ✅ Check database status
// router.get('/database-status', adminOnboardingController.checkDatabaseStatus);

// module.exports = router;


// routes/adminOnboarding.routes.js
// routes/adminOnboardingRoutes.js
import express from 'express';
import {
    getPendingRegistrations,
    completeEmployeeOnboarding,
    deletePendingRegistration,
    getUserDetails,
    checkDatabaseStatus
} from '../controllers/adminOnboardingController.js';

const router = express.Router();

// ✅ केवल ये routes:
router.get('/pending-registrations', getPendingRegistrations);
router.put('/complete-onboarding/:employeeId', completeEmployeeOnboarding);
router.delete('/pending-registration/:employeeId', deletePendingRegistration);
router.get('/user/:employeeId', getUserDetails);
router.get('/database-status', checkDatabaseStatus);

export default router;