// routes/sync.routes.js
import express from 'express';
import WorkSession from '../models/WorkSession.model.js';
import authMiddleware from '../middlewares/authMiddleware.js';

const router = express.Router();

/* =========================
   🌐 GET ACTIVE SESSIONS (FOR CROSS-DEVICE)
========================= */
router.get('/active-sessions', authMiddleware, async (req, res) => {
  try {
    const employeeId = req.user.id;
    const today = new Date().toISOString().slice(0, 10);
    
    const session = await WorkSession.findOne({
      employeeId,
      date: today,
      status: "WORKING"
    });
    
    if (!session) {
      return res.json({
        success: true,
        hasActiveSession: false,
        sessions: []
      });
    }
    
    // In production, you would store device-specific info
    const sessionData = {
      sessionId: session._id,
      employeeId: session.employeeId,
      workSeconds: session.workSeconds,
      idleSeconds: session.idleSeconds,
      startTime: session.startAt,
      lastUpdate: session.lastUpdateAt,
      // Device info would come from session metadata
      deviceInfo: session.metadata?.deviceInfo || {}
    };
    
    return res.json({
      success: true,
      hasActiveSession: true,
      sessions: [sessionData]
    });
    
  } catch (error) {
    console.error('❌ Get active sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get active sessions'
    });
  }
});

/* =========================
   🔄 SYNC SESSION (CROSS-DEVICE)
========================= */
router.post('/sync-session', authMiddleware, async (req, res) => {
  try {
    const employeeId = req.user.id;
    const { 
      sessionId, 
      deviceId, 
      activeSeconds, 
      idleSeconds,
      deviceInfo 
    } = req.body;
    
    const today = new Date().toISOString().slice(0, 10);
    
    let session = await WorkSession.findOne({
      _id: sessionId,
      employeeId,
      date: today
    });
    
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }
    
    // Update session with cross-device sync
    session.workSeconds = Math.max(session.workSeconds, activeSeconds || 0);
    session.idleSeconds = Math.max(session.idleSeconds, idleSeconds || 0);
    
    // Store device info in metadata
    if (!session.metadata) {
      session.metadata = {};
    }
    
    session.metadata.lastSync = new Date();
    session.metadata.devices = session.metadata.devices || [];
    
    // Add device if not already in list
    if (deviceId && !session.metadata.devices.includes(deviceId)) {
      session.metadata.devices.push(deviceId);
    }
    
    if (deviceInfo) {
      session.metadata.deviceInfo = session.metadata.deviceInfo || {};
      session.metadata.deviceInfo[deviceId] = deviceInfo;
    }
    
    await session.save();
    
    return res.json({
      success: true,
      message: 'Session synced successfully',
      data: {
        workSeconds: session.workSeconds,
        idleSeconds: session.idleSeconds,
        devices: session.metadata.devices
      }
    });
    
  } catch (error) {
    console.error('❌ Sync session error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sync session'
    });
  }
});

export default router;