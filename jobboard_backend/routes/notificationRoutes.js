const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect); // Toutes les routes ci-dessous sont protégées

router.get('/', notificationController.getNotifications);
router.patch('/read', notificationController.markAsRead);

module.exports = router;