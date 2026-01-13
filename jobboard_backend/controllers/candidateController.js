const pool = require('../config/db');

// --- 1. RÉCUPÉRER LE PROFIL COMPLET (Connecté) ---
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT c.*, u.email,
            COALESCE((SELECT json_agg(s.name) FROM candidate_skills cs JOIN skills s ON cs.skill_id = s.id WHERE cs.candidate_id = c.id), '[]') as skills
            FROM candidates c
            JOIN users u ON c.user_id = u.id
            WHERE c.user_id = $1
        `;
        const { rows } = await pool.query(query, [userId]);
        if (rows.length === 0) return res.status(404).json({ message: "Profil candidat introuvable" });
        res.json(rows[0]);
    } catch (err) {
        console.error("Erreur getProfile:", err);
        res.status(500).json({ error: "Erreur serveur" });
    }
};

// --- 2. METTRE À JOUR LE PROFIL ---
exports.updateProfile = async (req, res) => {
    const client = await pool.connect();
    try {
        const userId = req.user.id;
        const { title, phone, address, location, bio, skills } = req.body;
        const finalLocation = location || address; 

        await client.query('BEGIN');
        const updateQuery = `
            UPDATE candidates SET title = COALESCE($1, title), phone = COALESCE($2, phone), address = COALESCE($3, address), bio = COALESCE($4, bio)
            WHERE user_id = $5 RETURNING id
        `;
        const resCand = await client.query(updateQuery, [title, phone, finalLocation, bio, userId]);
        
        if (resCand.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ message: "Candidat introuvable" });
        }
        const candidateId = resCand.rows[0].id;

        if (skills && Array.isArray(skills)) {
            await client.query('DELETE FROM candidate_skills WHERE candidate_id = $1', [candidateId]);
            for (const skillName of skills) {
                let skillId;
                const checkSkill = await client.query('SELECT id FROM skills WHERE name ILIKE $1', [skillName.trim()]);
                if (checkSkill.rows.length > 0) {
                    skillId = checkSkill.rows[0].id;
                } else {
                    const newSkill = await client.query('INSERT INTO skills (name) VALUES ($1) RETURNING id', [skillName.trim()]);
                    skillId = newSkill.rows[0].id;
                }
                await client.query('INSERT INTO candidate_skills (candidate_id, skill_id) VALUES ($1, $2)', [candidateId, skillId]);
            }
        }
        await client.query('COMMIT');
        res.json({ message: "Profil mis à jour avec succès !" });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: err.message });
    } finally {
        client.release();
    }
};

// --- 3. UPLOADS ---
exports.uploadPhoto = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Aucun fichier envoyé" });
        const photoUrl = `/uploads/${req.file.filename}`; 
        await pool.query('UPDATE candidates SET profile_picture_url = $1 WHERE user_id = $2', [photoUrl, req.user.id]);
        res.json({ message: "Photo mise à jour", url: photoUrl });
    } catch (err) { res.status(500).json({ error: "Erreur upload photo" }); }
};

exports.uploadCv = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Veuillez uploader un fichier" });
        const cvUrl = `/uploads/${req.file.filename}`;
        await pool.query('UPDATE candidates SET cv_url = $1 WHERE user_id = $2', [cvUrl, req.user.id]);
        res.json({ message: "CV uploadé avec succès", url: cvUrl });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- 4. FONCTIONNALITÉS ---
exports.createAlert = async (req, res) => {
    try {
        const { keyword, location } = req.body;
        const candidateRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [req.user.id]);
        if (candidateRes.rows.length === 0) return res.status(404).json({ message: "Profil inexistant" });
        const result = await pool.query('INSERT INTO job_alerts (candidate_id, keyword, location) VALUES ($1, $2, $3) RETURNING *', [candidateRes.rows[0].id, keyword, location]);
        res.status(201).json(result.rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.toggleFavorite = async (req, res) => {
    try {
        const { jobId } = req.body; 
        const candidateRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [req.user.id]);
        if (candidateRes.rows.length === 0) return res.status(404).json({ message: "Profil inexistant" });
        await pool.query(`INSERT INTO favorites (candidate_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [candidateRes.rows[0].id, jobId]);
        res.json({ message: "Favori ajouté" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getMyFavorites = async (req, res) => {
    try {
        const candidateRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [req.user.id]);
        if (candidateRes.rows.length === 0) return res.status(404).json({ message: "Profil inexistant" });
        const favorites = await pool.query('SELECT f.*, j.title, j.company_id, j.location, j.salary_max FROM favorites f JOIN jobs j ON f.job_id = j.id WHERE f.candidate_id = $1', [candidateRes.rows[0].id]);
        res.json(favorites.rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// --- 5. NOUVELLES FONCTIONS MANQUANTES (Pour corriger le crash) ---

exports.getPublicProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const query = `
            SELECT c.id, c.firstname, c.lastname, c.title, c.bio, c.profile_picture_url, c.github_url, c.linkedin_url 
            FROM candidates c WHERE c.id = $1`;
        const { rows } = await pool.query(query, [id]);
        if (rows.length === 0) return res.status(404).json({ message: "Profil introuvable" });
        res.json(rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.addExperience = async (req, res) => {
    try {
        const { position, company, start_date, end_date, description } = req.body;
        const candidateRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [req.user.id]);
        if (candidateRes.rows.length === 0) return res.status(404).json({ message: "Profil inexistant" });
        
        await pool.query(
            'INSERT INTO experiences (candidate_id, position, company, start_date, end_date, description) VALUES ($1, $2, $3, $4, $5, $6)',
            [candidateRes.rows[0].id, position, company, start_date, end_date, description]
        );
        res.status(201).json({ message: "Expérience ajoutée" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
// --- 7. DASHBOARD STATS (NOUVEAU) ---
exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Récupérer l'ID du candidat et ses infos de base
        const candRes = await pool.query('SELECT * FROM candidates WHERE user_id = $1', [userId]);
        if (candRes.rows.length === 0) return res.status(404).json({ message: "Profil introuvable" });
        const candidate = candRes.rows[0];

        // 2. Compter les candidatures totales
        const countRes = await pool.query('SELECT COUNT(*) FROM applications WHERE candidate_id = $1', [candidate.id]);
        const totalApplications = parseInt(countRes.rows[0].count);

        // 3. Récupérer les 3 dernières candidatures (avec infos Job + Company)
        const appsQuery = `
            SELECT a.id, a.status, a.applied_at, 
                   j.title as job_title, 
                   comp.company_name, comp.logo_url
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN companies comp ON j.company_id = comp.id
            WHERE a.candidate_id = $1
            ORDER BY a.applied_at DESC
            LIMIT 3
        `;
        const recentApps = await pool.query(appsQuery, [candidate.id]);

        // 4. Calcul simple de la complétion du profil (Logique métier)
        let completion = 0;
        if (candidate.firstname) completion += 20;
        if (candidate.title) completion += 20;
        if (candidate.bio) completion += 20;
        if (candidate.cv_url) completion += 20;
        if (candidate.profile_picture_url) completion += 20;

        // 5. Compter les favoris
        const favRes = await pool.query('SELECT COUNT(*) FROM favorites WHERE candidate_id = $1', [candidate.id]);
        
        res.json({
            stats: {
                applications: totalApplications,
                favorites: parseInt(favRes.rows[0].count),
                completion: completion,
                // Pour "Vues du profil", si tu n'as pas de table analytics, on peut mettre une valeur par défaut ou random pour l'instant
                views: 0 
            },
            recentApplications: recentApps.rows
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

// --- 8. MES CANDIDATURES (LISTE COMPLÈTE) ---
exports.getMyApplications = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Récupérer l'ID candidat
        const candRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [userId]);
        if (candRes.rows.length === 0) return res.status(404).json({ message: "Profil introuvable" });
        const candidateId = candRes.rows[0].id;

        // 2. Récupérer les candidatures avec les détails du Job et de l'Entreprise
        const query = `
            SELECT 
                a.id, a.status, a.applied_at,
                j.title as job_title, j.location, j.contract_type,
                c.company_name, c.logo_url
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN companies c ON j.company_id = c.id
            WHERE a.candidate_id = $1
            ORDER BY a.applied_at DESC
        `;
        
        const { rows } = await pool.query(query, [candidateId]);
        res.json(rows);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur récupération candidatures" });
    }
};

// --- 9. MES FAVORIS (CORRIGÉ) ---
exports.getMyFavorites = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Récupérer l'ID candidat
        const candRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [userId]);
        if (candRes.rows.length === 0) return res.status(404).json({ message: "Profil introuvable" });
        const candidateId = candRes.rows[0].id;

        // 2. Requête sans f.id (on utilise job_id pour identifier la ligne)
        const query = `
            SELECT 
                j.id as job_id, 
                j.title, 
                j.location, 
                j.contract_type, 
                j.salary_max, 
                j.created_at,
                c.company_name, 
                c.logo_url
            FROM favorites f
            JOIN jobs j ON f.job_id = j.id
            JOIN companies c ON j.company_id = c.id
            WHERE f.candidate_id = $1
            ORDER BY j.created_at DESC
        `;
        
        const { rows } = await pool.query(query, [candidateId]);
        res.json(rows);

    } catch (err) {
        console.error("Erreur SQL Favoris:", err);
        res.status(500).json({ error: "Erreur récupération favoris" });
    }
};

// --- 10. SUPPRIMER UN FAVORI (CORRIGÉ) ---
exports.removeFavorite = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params; // Ici 'id' sera le jobId envoyé par le front

        // Récupérer l'id candidat
        const candRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [userId]);
        const candidateId = candRes.rows[0].id;

        await pool.query(
            'DELETE FROM favorites WHERE candidate_id = $1 AND job_id = $2', 
            [candidateId, id]
        );
        
        res.json({ message: "Favori supprimé" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// --- 11. RECHERCHE DE CANDIDATS (SOURCING) ---
exports.searchCandidates = async (req, res) => {
    try {
        const { keyword, location } = req.query; // Récupération des paramètres ?keyword=...

        let query = `
            SELECT c.id, c.firstname, c.lastname, c.title, c.address as location, c.profile_picture_url,
                   COALESCE((SELECT json_agg(s.name) FROM candidate_skills cs JOIN skills s ON cs.skill_id = s.id WHERE cs.candidate_id = c.id), '[]') as skills
            FROM candidates c
            WHERE 1=1
        `;
        const params = [];

        if (keyword) {
            params.push(`%${keyword}%`);
            query += ` AND (c.title ILIKE $${params.length} OR c.bio ILIKE $${params.length})`;
        }

        if (location) {
            params.push(`%${location}%`);
            query += ` AND c.address ILIKE $${params.length}`;
        }

        query += ` ORDER BY c.id DESC`;

        const { rows } = await pool.query(query, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur lors de la recherche" });
    }
};

// RÉCUPÉRER LES ALERTES
exports.getAlerts = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // 1. Trouver le candidat lié à l'USER
        const candidateRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [userId]);
        
        if (candidateRes.rows.length === 0) {
            console.log("⚠️ Aucun profil candidat trouvé pour l'user:", userId);
            return res.json([]); 
        }

        const candidateId = candidateRes.rows[0].id;

        // 2. Sélectionner les alertes (Vérifie bien l'ordre DESC sur created_at)
        const result = await pool.query(
            'SELECT id, keyword, location, created_at FROM job_alerts WHERE candidate_id = $1 ORDER BY created_at DESC',
            [candidateId]
        );
        
        res.json(result.rows);
    } catch (err) {
        console.error("❌ ERREUR GET ALERTS:", err.message);
        res.status(500).json({ error: err.message });
    }
};

// CRÉER UNE ALERTE
exports.createAlert = async (req, res) => {
    try {
        const { keyword, location } = req.body;
        const userId = req.user.id;

        const candidateRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [userId]);
        
        if (candidateRes.rows.length === 0) {
            return res.status(404).json({ message: "Créez votre profil avant d'activer des alertes." });
        }

        const candidateId = candidateRes.rows[0].id;

        // Insertion selon ta structure : id (auto), candidate_id, keyword, location, created_at (default)
        const query = `
            INSERT INTO job_alerts (candidate_id, keyword, location) 
            VALUES ($1, $2, $3) 
            RETURNING *
        `;
        const result = await pool.query(query, [candidateId, keyword, location]);
        
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error("❌ ERREUR CREATE ALERT:", err.message);
        res.status(500).json({ error: err.message });
    }
};
// C. Supprimer une alerte
exports.deleteAlert = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM job_alerts WHERE id = $1', [id]);
        res.json({ message: "Alerte supprimée" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

