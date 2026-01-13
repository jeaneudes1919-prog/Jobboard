const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { protect, restrictTo } = require('../middlewares/authMiddleware'); // Ajout de restrictTo pour la sécurité
const upload = require('../middlewares/uploadMiddleware'); // Utilise ton middleware centralisé

// ROUTES PUBLIQUES
router.get('/public/:id', companyController.getPublicProfile);

// APPLIQUER LA PROTECTION SUR TOUTES LES ROUTES SUIVANTES
router.use(protect);
router.use(restrictTo('entreprise')); // Sécurité : Seules les entreprises accèdent à ces routes

// Dashboard
router.get('/dashboard', companyController.getCompanyDashboard);

// Profil
router.get('/profile', companyController.getProfile);
router.post('/profile', companyController.updateProfile);
router.post('/upload-logo', upload.single('logo'), companyController.uploadLogo);

// Jobs
router.post('/jobs', companyController.postJob);
router.get('/jobs', companyController.getMyJobs);
router.patch('/jobs/:jobId/status', companyController.changeJobStatus);

// Candidatures (HARMONISATION : on utilise :id ici pour correspondre au contrôleur)
router.get('/jobs/:jobId/applications', companyController.getJobApplications);
router.patch('/applications/:id/status', companyController.updateApplicationStatus);

// Sourcing & CV
router.post('/search-candidates', companyController.searchCandidates);
router.get('/download-cv/:filename', companyController.downloadCandidateCv);

module.exports = router;