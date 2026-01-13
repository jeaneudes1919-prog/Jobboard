const pool = require('../config/db');

// ==========================================
// 1. RECHERCHE ET LISTING (PUBLIC)
// ==========================================

// B.9 Recherche avancée d'offres
exports.searchJobs = async (req, res) => {
    try {
        const { keyword, location } = req.query;
        
        // Requête de base : on veut les infos du job + le nom/logo de l'entreprise
        let query = `
            SELECT j.*, c.company_name, c.logo_url 
            FROM jobs j
            JOIN companies c ON j.company_id = c.id
            WHERE j.status = 'active'
        `;
        
        const params = [];
        let paramCounter = 1;

        // Filtre 1 : Mot-clé (cherche dans le titre OU les tags)
        if (keyword) {
            query += ` AND (j.title ILIKE $${paramCounter} OR j.tags ILIKE $${paramCounter})`;
            params.push(`%${keyword}%`);
            paramCounter++;
        }

        // Filtre 2 : Localisation
        if (location) {
            query += ` AND j.location ILIKE $${paramCounter}`;
            params.push(`%${location}%`);
            paramCounter++;
        }

        // Tri par date de création (les plus récentes en premier)
        query += ` ORDER BY j.created_at DESC`;

        const result = await pool.query(query, params);
        res.json(result.rows);

    } catch (err) {
        console.error("--- ERREUR RECHERCHE ---", err); 
        res.status(500).json({ error: "Erreur lors de la recherche d'offres." });
    }
};

// ==========================================
// 2. CONSULTATION DÉTAILLÉE
// ==========================================

exports.getJobDetails = async (req, res) => {
    try {
        const { id } = req.params;

        // On récupère tout, y compris la description de l'entreprise
        const query = `
            SELECT j.*, c.company_name, c.logo_url, c.description as company_description, c.website_url
            FROM jobs j
            JOIN companies c ON j.company_id = c.id
            WHERE j.id = $1
        `;
        const result = await pool.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Offre non trouvée ou supprimée" });
        }

        const job = result.rows[0];

        // --- BONUS : Historique de navigation (Si l'utilisateur est connecté) ---
        // On enregistre silencieusement que le candidat a vu cette offre
        if (req.user && req.user.role === 'candidat') {
            // On le fait de manière asynchrone sans bloquer la réponse (pas de await bloquant)
            (async () => {
                try {
                    const candRes = await pool.query('SELECT id FROM candidates WHERE user_id = $1', [req.user.id]);
                    if (candRes.rows.length > 0) {
                        await pool.query(
                            'INSERT INTO job_views (candidate_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                            [candRes.rows[0].id, id]
                        );
                    }
                } catch (e) {
                    console.error("Erreur log historique:", e.message);
                }
            })();
        }
        // ----------------------------------------------------------------------

        res.json(job);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

// ==========================================
// 3. CANDIDATURE (PROTECTED)
// ==========================================

// B.10 Postuler à une offre
exports.applyToJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const { cover_letter } = req.body;
        const userId = req.user.id;

        // 1. Vérifier que c'est bien un candidat
        const candidateRes = await pool.query('SELECT id, firstname, lastname FROM candidates WHERE user_id = $1', [userId]);
        if (candidateRes.rows.length === 0) {
            return res.status(403).json({ message: "Veuillez d'abord compléter votre profil candidat" });
        }
        const candidateId = candidateRes.rows[0].id;
        const candidateName = `${candidateRes.rows[0].firstname} ${candidateRes.rows[0].lastname}`;

        // 2. Vérifier si le job existe et est actif
        const jobCheck = await pool.query('SELECT title, status FROM jobs WHERE id = $1', [jobId]);
        if (jobCheck.rows.length === 0) return res.status(404).json({ message: "Offre introuvable" });
        if (jobCheck.rows[0].status !== 'active') return res.status(400).json({ message: "Cette offre n'est plus active" });

        // 3. Vérifier s'il a déjà postulé (Évite les doublons)
        const existingApp = await pool.query(
            'SELECT id FROM applications WHERE candidate_id = $1 AND job_id = $2',
            [candidateId, jobId]
        );
        if (existingApp.rows.length > 0) {
            return res.status(400).json({ message: "Vous avez déjà postulé à cette offre." });
        }

        // 4. Insérer la candidature
        const insertQuery = `
            INSERT INTO applications (candidate_id, job_id, cover_letter, status, applied_at)
            VALUES ($1, $2, $3, 'sent', NOW())
            RETURNING *
        `;
        const application = await pool.query(insertQuery, [candidateId, jobId, cover_letter]);

        // --- 5. NOTIFICATION POUR LE RECRUTEUR ---
        // On récupère le user_id du recruteur
        const companyUserRes = await pool.query(`
            SELECT c.user_id 
            FROM jobs j 
            JOIN companies c ON j.company_id = c.id 
            WHERE j.id = $1`, [jobId]
        );

        if (companyUserRes.rows.length > 0) {
            const recruiterId = companyUserRes.rows[0].user_id;
            const jobTitle = jobCheck.rows[0].title;

            await pool.query(
                `INSERT INTO notifications (user_id, title, message, link) 
                 VALUES ($1, $2, $3, $4)`,
                [
                    recruiterId, 
                    'Nouvelle candidature 🚀', 
                    `${candidateName} a postulé pour : ${jobTitle}`, 
                    `/entreprise/jobs/${jobId}/applications`
                ]
            );
        }
        // ---------------------------------------------

        res.status(201).json({ 
            message: "Candidature envoyée avec succès !", 
            application: application.rows[0] 
        });

    } catch (err) {
        console.error("Erreur candidature:", err);
        res.status(500).json({ error: "Une erreur est survenue lors de l'envoi de la candidature." });
    }
};