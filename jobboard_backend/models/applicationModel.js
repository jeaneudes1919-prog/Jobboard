const pool = require('../config/db');

const Application = {
    // 19. Voir les candidats pour une offre spécifique
    getApplicationsByJob: async (jobId, companyId) => {
        const query = `
            SELECT a.id as application_id, a.status, a.applied_at, a.cover_letter,
                   c.id as candidate_id, c.firstname, c.lastname, c.cv_url, u.email
            FROM applications a
            JOIN candidates c ON a.candidate_id = c.id
            JOIN users u ON c.user_id = u.id
            JOIN jobs j ON a.job_id = j.id
            WHERE a.job_id = $1 AND j.company_id = $2
            ORDER BY a.applied_at DESC;
        `;
        const res = await pool.query(query, [jobId, companyId]);
        return res.rows;
    },

    // 20. Workflow de Recrutement : Changer le statut
    updateStatus: async (applicationId, companyId, newStatus) => {
        const query = `
            UPDATE applications a
            SET status = $1
            FROM jobs j
            WHERE a.job_id = j.id AND a.id = $2 AND j.company_id = $3
            RETURNING a.*;
        `;
        const res = await pool.query(query, [newStatus, applicationId, companyId]);
        return res.rows[0];
    },

    // 21. Candidathèque (Sourcing) : Recherche de candidats
    searchCandidates: async (skills) => {
        // Recherche par tags de compétences
        const query = `
            SELECT DISTINCT c.*, u.email
            FROM candidates c
            JOIN users u ON c.user_id = u.id
            JOIN candidate_skills cs ON c.id = cs.candidate_id
            JOIN skills s ON cs.skill_id = s.id
            WHERE s.name ANY($1)
        `;
        const res = await pool.query(query, [skills]);
        return res.rows;
    }
};

module.exports = Application;