const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

// --- ROUTES PUBLIQUES ---

// 1. Recherche (Doit être placée AVANT /:id)
router.get('/search', jobController.searchJobs);

// 2. Détails d'une offre
router.get('/:id', jobController.getJobDetails);


// --- ROUTES PROTÉGÉES (Candidats uniquement) ---

// 3. Postuler à une offre
// On utilise 'protect' pour vérifier qu'il est connecté
// On utilise 'restrictTo' pour vérifier que c'est bien un candidat (et pas une entreprise)
router.post('/:jobId/apply', protect, restrictTo('candidat'), jobController.applyToJob);

module.exports = router;