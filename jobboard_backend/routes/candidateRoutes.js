const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidateController');
const { protect } = require('../middlewares/authMiddleware'); 
const multer = require('multer');
const path = require('path');

// --- IMPORTS MIDDLEWARES ---
// 1. On importe le middleware sécurisé pour les CVs (PDF uniquement)
const uploadCvMiddleware = require('../middlewares/uploadMiddleware'); 

// 2. Configuration Multer locale pour les PHOTOS (Images uniquement)
const photoStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'), // Tu pourras changer pour 'uploads/photos/' plus tard
    filename: (req, file, cb) => cb(null, `photo-${req.user.id}-${Date.now()}${path.extname(file.originalname)}`)
});

const photoFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Format non supporté. Images uniquement.'), false);
    }
};

const uploadPhotoMiddleware = multer({ 
    storage: photoStorage,
    fileFilter: photoFilter,
    limits: { fileSize: 2 * 1024 * 1024 } // Limite 2MB pour les photos
});


// --- 1. ROUTES PUBLIQUES ---
// IMPORTANT : /search doit être au-dessus de /public-profile/:id
router.get('/search', candidateController.searchCandidates); 
router.get('/public-profile/:id', candidateController.getPublicProfile);


// --- 2. ROUTES PROTÉGÉES (Nécessitent un Token) ---
router.use(protect); 

// Dashboard & Stats
router.get('/dashboard', candidateController.getDashboardStats);
router.get('/applications', candidateController.getMyApplications);

// Profil & Expériences
router.get('/profile', candidateController.getProfile);
router.post('/profile', candidateController.updateProfile);
router.post('/experience', candidateController.addExperience);

// Uploads (Photo & CV)
// Utilisation : uploadPhotoMiddleware pour l'image, uploadCvMiddleware pour le PDF
router.post('/upload-photo', uploadPhotoMiddleware.single('photo'), candidateController.uploadPhoto);
router.post('/upload-cv', uploadCvMiddleware.single('cv'), candidateController.uploadCv);

// Favoris
router.get('/favorites', candidateController.getMyFavorites);
router.post('/favorites', candidateController.toggleFavorite);
router.delete('/favorites/:id', candidateController.removeFavorite);

// Alertes (Doublon corrigé ici)
router.get('/alerts', candidateController.getAlerts);
router.post('/alerts', candidateController.createAlert);
router.delete('/alerts/:id', candidateController.deleteAlert);

module.exports = router;