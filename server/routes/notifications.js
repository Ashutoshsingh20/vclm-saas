import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import db from '../database/index.js';

const router = express.Router();

// Get user notifications
router.get('/', authenticateToken, (req, res) => {
  const notifications = db.getNotificationsByUser(req.user.id);
  res.json(notifications);
});

// Mark notification as read
router.patch('/:id/read', authenticateToken, (req, res) => {
  const notification = db.markNotificationRead(req.params.id);
  
  if (!notification) {
    return res.status(404).json({ error: 'Notification not found' });
  }

  res.json(notification);
});

// Mark all as read
router.patch('/read-all', authenticateToken, (req, res) => {
  const notifications = db.getNotificationsByUser(req.user.id);
  
  notifications.forEach(n => {
    db.markNotificationRead(n.id);
  });

  res.json({ message: 'All notifications marked as read' });
});

export default router;
