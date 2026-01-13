const pool = require('../config/db');

const Company = {
    // 15. Fiche Entreprise (Création/Mise à jour)
    upsertProfile: async (userId, data) => {
        const query = `
            INSERT INTO companies (user_id, company_name, siret, website_url, description, logo_url, headquarters_address)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT (user_id) DO UPDATE SET
                company_name = EXCLUDED.company_name,
                siret = EXCLUDED.siret,
                website_url = EXCLUDED.website_url,
                description = EXCLUDED.description,
                logo_url = EXCLUDED.logo_url,
                headquarters_address = EXCLUDED.headquarters_address
            RETURNING *;
        `;
        const values = [userId, data.company_name, data.siret, data.website_url, data.description, data.logo_url, data.headquarters_address];
        const res = await pool.query(query, values);
        return res.rows[0];
    },

    // 16. Publication d'Offre
    createJob: async (companyId, data) => {
        const query = `
            INSERT INTO jobs (company_id, title, description, location, salary_min, salary_max, contract_type, remote_policy)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *;
        `;
        const values = [companyId, data.title, data.description, data.location, data.salary_min, data.salary_max, data.contract_type, data.remote_policy];
        const res = await pool.query(query, values);
        return res.rows[0];
    },

    // 17. Gestion des Offres (Modifier / Statut)
    updateJobStatus: async (jobId, companyId, status) => {
        const query = `
            UPDATE jobs SET status = $1 
            WHERE id = $2 AND company_id = $3 
            RETURNING *;
        `;
        const res = await pool.query(query, [status, jobId, companyId]);
        return res.rows[0];
    },

    // Lister les offres d'une entreprise spécifique
    getMyJobs: async (companyId) => {
        const query = `SELECT * FROM jobs WHERE company_id = $1 ORDER BY created_at DESC`;
        const res = await pool.query(query, [companyId]);
        return res.rows;
    }
};

module.exports = Company;