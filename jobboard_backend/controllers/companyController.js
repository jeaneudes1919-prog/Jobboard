const pool = require('../config/db');
const path = require('path');
const fs = require('fs');

// ==========================================
// 1. TABLEAU DE BORD (DASHBOARD)
// ==========================================
exports.getCompanyDashboard = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Récupérer l'ID entreprise
        const compRes = await pool.query('SELECT id FROM companies WHERE user_id = $1', [userId]);
        if (compRes.rows.length === 0) return res.status(404).json({ message: "Profil entreprise non trouvé" });
        const companyId = compRes.rows[0].id;

        // 2. Statistiques (Offres actives, Total candidatures, Candidatures 'sent' à traiter)
        const statsQuery = `
            SELECT 
                (SELECT COUNT(*) FROM jobs WHERE company_id = $1 AND status = 'active') as active_jobs,
                (SELECT COUNT(*) FROM applications a JOIN jobs j ON a.job_id = j.id WHERE j.company_id = $1) as total_applications,
                (SELECT COUNT(*) FROM applications a JOIN jobs j ON a.job_id = j.id WHERE j.company_id = $1 AND a.status = 'sent') as new_applications
        `;
        const stats = await pool.query(statsQuery, [companyId]);

        // 3. Les 5 dernières candidatures reçues
        const recentAppsQuery = `
            SELECT 
                a.id, a.status, a.applied_at, 
                j.title as job_title, 
                c.firstname, c.lastname, c.profile_picture_url
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN candidates c ON a.candidate_id = c.id
            WHERE j.company_id = $1
            ORDER BY a.applied_at DESC
            LIMIT 5
        `;
        const recentApps = await pool.query(recentAppsQuery, [companyId]);

        res.json({
            stats: stats.rows[0],
            recentApplications: recentApps.rows
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Erreur dashboard recruteur" });
    }
};

// ==========================================
// 2. GESTION PROFIL ENTREPRISE
// ==========================================
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { company_name, siret, website_url, description, headquarters_address } = req.body;

        const query = `
            UPDATE companies 
            SET company_name = COALESCE($1, company_name),
                siret = COALESCE($2, siret),
                website_url = COALESCE($3, website_url),
                description = COALESCE($4, description),
                headquarters_address = COALESCE($5, headquarters_address)
            WHERE user_id = $6
            RETURNING *
        `;
        const result = await pool.query(query, [company_name, siret, website_url, description, headquarters_address, userId]);

        if (result.rows.length === 0) return res.status(404).json({ message: "Entreprise non trouvée" });

        res.json({ message: "Profil mis à jour", profile: result.rows[0] });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getProfile = async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM companies WHERE user_id = $1', [req.user.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: "Profil introuvable" });
        res.json(result.rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// Récupérer un profil public (pour les candidats qui cliquent sur le nom de l'entreprise)
exports.getPublicProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT company_name, logo_url, website_url, description, headquarters_address FROM companies WHERE id = $1', [id]);
        if (result.rows.length === 0) return res.status(404).json({ message: "Entreprise introuvable" });
        res.json(result.rows[0]);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// Upload du Logo
exports.uploadLogo = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Aucun fichier envoyé" });

        const userId = req.user.id;
        const logoUrl = `/uploads/${req.file.filename}`;

        await pool.query('UPDATE companies SET logo_url = $1 WHERE user_id = $2', [logoUrl, userId]);
        res.json({ message: "Logo mis à jour", logo_url: logoUrl });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ==========================================
// 3. GESTION DES OFFRES (JOBS)
// ==========================================
exports.postJob = async (req, res) => {
    try {
        const { title, description, location, salary_min, salary_max, contract_type, tags } = req.body;

        // 1. Récupérer l'ID de l'entreprise
        const compRes = await pool.query('SELECT id, company_name FROM companies WHERE user_id = $1', [req.user.id]);
        if (compRes.rows.length === 0) return res.status(404).json({ message: "Profil entreprise incomplet" });

        const companyId = compRes.rows[0].id;
        const companyName = compRes.rows[0].company_name;

        // 2. Insertion du Job
        const insertQuery = `
            INSERT INTO jobs (company_id, title, description, location, salary_min, salary_max, contract_type, tags, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active')
            RETURNING *
        `;
        const result = await pool.query(insertQuery, [
            companyId,
            title,
            description,
            location,
            salary_min,
            salary_max,
            contract_type,
            // Si tags est un tableau, on le transforme en string séparée par des virgules
            Array.isArray(tags) ? tags.join(',') : tags
        ]);
        const newJob = result.rows[0];

        // --- 3. AUTOMATISATION : NOTIFICATION AUX CANDIDATS (ALERTES) ---
        // On cherche les candidats qui ont une alerte correspondant au titre du job
        // La requête cherche si le mot-clé de l'alerte est contenu dans le titre du job (insensible à la casse)
        const alertQuery = `
            SELECT ja.candidate_id, u.id as user_id 
            FROM job_alerts ja
            JOIN candidates c ON ja.candidate_id = c.id
            JOIN users u ON c.user_id = u.id
            WHERE $1 ILIKE '%' || ja.keyword || '%'
        `;
        const interestedCandidates = await pool.query(alertQuery, [title]);

        // On envoie une notification à chaque candidat trouvé
        for (let cand of interestedCandidates.rows) {
            await pool.query(
                'INSERT INTO notifications (user_id, title, message, link) VALUES ($1, $2, $3, $4)',
                [
                    cand.user_id,
                    'Nouvelle offre correspondante !',
                    `${companyName} vient de publier une offre "${title}" qui pourrait vous intéresser.`,
                    `/offres/${newJob.id}`
                ]
            );
        }
        // -------------------------------------------------------------

        res.status(201).json(newJob);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

exports.getMyJobs = async (req, res) => {
    try {
        const compRes = await pool.query('SELECT id FROM companies WHERE user_id = $1', [req.user.id]);
        if (compRes.rows.length === 0) return res.status(404).json({ message: "Profil introuvable" });

        const query = `
            SELECT j.*, COUNT(a.id) as applicants_count 
            FROM jobs j
            LEFT JOIN applications a ON j.id = a.job_id
            WHERE j.company_id = $1
            GROUP BY j.id
            ORDER BY j.created_at DESC
        `;
        const result = await pool.query(query, [compRes.rows[0].id]);
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.changeJobStatus = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { status } = req.body; // 'active' ou 'closed'

        const compRes = await pool.query('SELECT id FROM companies WHERE user_id = $1', [req.user.id]);

        // Vérification de propriété
        const jobCheck = await pool.query('SELECT id FROM jobs WHERE id = $1 AND company_id = $2', [jobId, compRes.rows[0].id]);
        if (jobCheck.rows.length === 0) return res.status(403).json({ message: "Non autorisé" });

        await pool.query('UPDATE jobs SET status = $1 WHERE id = $2', [status, jobId]);
        res.json({ message: "Statut mis à jour" });
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// ==========================================
// 4. GESTION CANDIDATURES
// ==========================================
exports.getJobApplications = async (req, res) => {
    try {
        const { jobId } = req.params;

        // Vérif appartenance
        const compRes = await pool.query('SELECT id FROM companies WHERE user_id = $1', [req.user.id]);
        const jobCheck = await pool.query('SELECT id FROM jobs WHERE id = $1 AND company_id = $2', [jobId, compRes.rows[0].id]);
        if (jobCheck.rows.length === 0) return res.status(403).json({ message: "Non autorisé" });

        // Récupérer les candidats liés
        const query = `
            SELECT a.id as application_id, a.status, a.applied_at, a.cover_letter,
                   c.firstname, c.lastname, c.title, c.profile_picture_url, c.cv_url,
                   u.email
            FROM applications a
            JOIN candidates c ON a.candidate_id = c.id
            JOIN users u ON c.user_id = u.id
            WHERE a.job_id = $1
            ORDER BY a.applied_at DESC
        `;
        const result = await pool.query(query, [jobId]);
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

// controllers/companyController.js

exports.updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params; // C'est bien :id maintenant
        const { status } = req.body; 
        const userId = req.user.id; // ID du recruteur connecté

        // 1. VÉRIFICATION DE SÉCURITÉ : Est-ce que ce job appartient bien à cette entreprise ?
        const ownershipCheck = await pool.query(`
            SELECT a.id 
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN companies c ON j.company_id = c.id
            WHERE a.id = $1 AND c.user_id = $2
        `, [id, userId]);

        if (ownershipCheck.rows.length === 0) {
            return res.status(403).json({ message: "Vous n'êtes pas autorisé à modifier cette candidature." });
        }

        // 2. Mise à jour du statut
        const updateResult = await pool.query(
            'UPDATE applications SET status = $1 WHERE id = $2 RETURNING job_id, candidate_id',
            [status, id]
        );

        const { job_id, candidate_id } = updateResult.rows[0];

        // 3. Notification au candidat (Ton code était bon, on le garde)
        const details = await pool.query(`
            SELECT j.title, c.user_id as candidate_user_id 
            FROM jobs j
            JOIN candidates c ON c.id = $1
            WHERE j.id = $2
        `, [candidate_id, job_id]);

        if (details.rows.length > 0) {
            const { title, candidate_user_id } = details.rows[0];
            const message = status === 'interview' 
                ? `Bonne nouvelle ! Votre candidature pour "${title}" a été retenue pour un entretien.`
                : `Votre candidature pour "${title}" n'a pas été retenue.`;

            await pool.query(
                'INSERT INTO notifications (user_id, title, message, link) VALUES ($1, $2, $3, $4)',
                [candidate_user_id, status === 'interview' ? 'Invitation entretien 📅' : 'Mise à jour candidature', message, '/candidat/applications']
            );
        }

        res.json({ message: "Statut mis à jour", status });

    } catch (err) {
        console.error("ERREUR:", err.message);
        res.status(500).json({ error: "Erreur serveur" });
    }
};

// ==========================================
// 5. SOURCING & CV
// ==========================================
exports.searchCandidates = async (req, res) => {
    try {
        const { skills } = req.body; // ex: ['React', 'Node']
        if (!skills || skills.length === 0) return res.json([]);

        const query = `
            SELECT DISTINCT c.*, u.email
            FROM candidates c
            JOIN users u ON c.user_id = u.id
            JOIN candidate_skills cs ON c.id = cs.candidate_id
            JOIN skills s ON cs.skill_id = s.id
            WHERE s.name ILIKE ANY($1)
        `;
        const result = await pool.query(query, [skills]);
        res.json(result.rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.downloadCandidateCv = async (req, res) => {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '../uploads', filename);
    res.download(filePath, (err) => {
        if (err) {
            console.error(err);
            res.status(404).send("Fichier introuvable");
        }
    });
};