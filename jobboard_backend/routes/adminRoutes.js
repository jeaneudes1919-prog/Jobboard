const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
// RAPPEL : On a appelé la fonction 'restrictTo' dans le middleware, pas 'authorize'
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// Sécurité maximale : Seul l'admin passe ici
router.use(protect);
router.use(restrictTo('admin'));

// --- 1. DASHBOARD ---
router.get('/stats', adminController.getDashboardStats);
router.get('/logs', adminController.getSystemLogs); // <--- AJOUT CRUCIAL pour les logs

// --- 2. GESTION UTILISATEURS ---
router.get('/users', adminController.getAllUsers); // <--- AJOUT CRUCIAL pour la liste
router.patch('/users/:userId/block', adminController.toggleUserBlock);

// --- 3. GESTION OFFRES ---
router.get('/jobs', adminController.getAllJobs); // <--- AJOUT CRUCIAL pour la liste
router.patch('/jobs/:jobId/moderate', adminController.moderateJob);

// --- 4. CONFIGURATION ---
router.post('/skills', adminController.addSkill);

module.exports = router;