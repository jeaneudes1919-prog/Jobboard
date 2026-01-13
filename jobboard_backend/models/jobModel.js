// models/jobModel.js
const pool = require('../config/db');

const Job = {
    // RECHERCHE D'OFFRES
    search: async (filters) => {
        try {
            // Utilisation de 'active' pour correspondre au standard habituel
            let query = `
                SELECT j.*, c.company_name, c.logo_url 
                FROM jobs j 
                LEFT JOIN companies c ON j.company_id = c.id 
                WHERE j.status = 'active'
            `;
            const values = [];
            
            if (filters.keyword) {
                values.push(`%${filters.keyword}%`);
                query += ` AND (j.title ILIKE $${values.length} OR j.description ILIKE $${values.length})`;
            }

            if (filters.location) {
                values.push(`%${filters.location}%`);
                query += ` AND j.location ILIKE $${values.length}`;
            }
            
            query += ` ORDER BY j.created_at DESC`;

            const res = await pool.query(query, values);
            return res.rows;
        } catch (err) {
            console.error("Erreur SQL dans Job.search:", err.message);
            throw err;
        }
    },

    // POSTULER (Indispensable pour ton jobController.applyToJob)
    apply: async (candidateId, jobId, coverLetter) => {
        try {
            const query = `
                INSERT INTO applications (candidate_id, job_id, cover_letter, status)
                VALUES ($1, $2, $3, 'sent')
                RETURNING *
            `;
            const res = await pool.query(query, [candidateId, jobId, coverLetter]);
            return res.rows[0];
        } catch (err) {
            console.error("Erreur SQL dans Job.apply:", err.message);
            throw err;
        }
    }
};

module.exports = Job;