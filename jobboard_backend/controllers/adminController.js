const pool = require('../config/db');

// ==========================================
// 1. STATISTIQUES & DASHBOARD
// ==========================================

// 22. Récupérer les stats du Dashboard (Mis à jour SQL)
exports.getDashboardStats = async (req, res) => {
    try {
        const stats = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM users) as users,
                (SELECT COUNT(*) FROM jobs) as jobs,
                (SELECT COUNT(*) FROM companies) as companies,
                (SELECT COUNT(*) FROM applications) as applications
        `);
        res.json(stats.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur stats admin" });
    }
};

// [AJOUT] Récupérer les logs du système (Pour le Dashboard)
exports.getSystemLogs = async (req, res) => {
    try {
        // On vérifie d'abord si la table existe pour éviter le crash
        const logs = await pool.query('SELECT * FROM system_logs ORDER BY created_at DESC LIMIT 10');
        res.json(logs.rows);
    } catch (err) {
        // Si la table n'existe pas encore, on renvoie un tableau vide
        console.error("Erreur logs (table manquante ?):", err.message);
        res.json([]);
    }
};

// ==========================================
// 2. GESTION UTILISATEURS
// ==========================================

// [AJOUT] Lister tous les utilisateurs (Pour la page AdminUsers)
// 24. Bloquer/Débloquer un utilisateur
exports.toggleUserBlock = async (req, res) => {
    try {
        const { userId } = req.params;
        const { block } = req.body; // true = bloquer, false = débloquer

        // On met à jour la colonne is_blocked
        const query = 'UPDATE users SET is_blocked = $1 WHERE id = $2 RETURNING id, email, is_blocked';
        
        const result = await pool.query(query, [block, userId]);

        if (result.rows.length === 0) return res.status(404).json({ message: "Utilisateur introuvable" });

        res.json({ 
            message: block ? "Utilisateur bloqué" : "Utilisateur débloqué", 
            user: result.rows[0] 
        });
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
};

// PENSE AUSSI À METTRE À JOUR getAllUsers POUR RÉCUPÉRER CETTE COLONNE
exports.getAllUsers = async (req, res) => {
    try {
        // On sélectionne is_blocked en plus
        const users = await pool.query(`
            SELECT id, email, role, created_at, is_verified, is_blocked 
            FROM users 
            ORDER BY created_at DESC
        `);
        res.json(users.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 24. Bloquer/Débloquer un utilisateur


// ==========================================
// 3. MODÉRATION DES OFFRES
// ==========================================

// [AJOUT] Lister toutes les offres (Pour la page AdminJobs)
exports.getAllJobs = async (req, res) => {
    try {
        const jobs = await pool.query(`
            SELECT j.id, j.title, j.status, j.created_at, c.company_name
            FROM jobs j
            JOIN companies c ON j.company_id = c.id
            ORDER BY j.created_at DESC
        `);
        res.json(jobs.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// 23. Valider/Refuser une offre
exports.moderateJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { approve } = req.body; // true = valider, false = rejeter

        const status = approve ? 'active' : 'rejected';
        
        const result = await pool.query(
            'UPDATE jobs SET status = $1 WHERE id = $2 RETURNING *',
            [status, jobId]
        );

        if (result.rows.length === 0) return res.status(404).json({ message: "Offre introuvable" });

        res.json({ 
            message: approve ? "Offre validée et en ligne" : "Offre rejetée", 
            job: result.rows[0] 
        });
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
};

// ==========================================
// 4. CONFIGURATION (SKILLS)
// ==========================================

// 25. Ajouter une compétence officielle
exports.addSkill = async (req, res) => {
    try {
        const { name } = req.body;
        // On insère seulement si elle n'existe pas déjà
        const result = await pool.query(
            'INSERT INTO skills (name) VALUES ($1) ON CONFLICT (name) DO NOTHING RETURNING *', 
            [name]
        );
        
        if (result.rows.length === 0) {
            return res.json({ message: "Compétence déjà existante" });
        }

        res.status(201).json(result.rows[0]);
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
};