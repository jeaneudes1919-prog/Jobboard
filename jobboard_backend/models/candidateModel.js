const pool = require('../config/db');

const Candidate = {
    // Créer ou mettre à jour le profil de base
    upsertProfile: async (userId, data) => {
        const query = `
            INSERT INTO candidates (user_id, firstname, lastname, phone, address, bio, github_url, linkedin_url)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            ON CONFLICT (user_id) DO UPDATE SET
                firstname = EXCLUDED.firstname,
                lastname = EXCLUDED.lastname,
                phone = EXCLUDED.phone,
                address = EXCLUDED.address,
                bio = EXCLUDED.bio,
                github_url = EXCLUDED.github_url,
                linkedin_url = EXCLUDED.linkedin_url
            RETURNING *;
        `;
        const values = [userId, data.firstname, data.lastname, data.phone, data.address, data.bio, data.github_url, data.linkedin_url];
        const res = await pool.query(query, values);
        return res.rows[0];
    },

    // Récupérer le profil complet (avec expériences et formations)
    getFullProfile: async (userId) => {
        const candidateRes = await pool.query('SELECT * FROM candidates WHERE user_id = $1', [userId]);
        if (candidateRes.rows.length === 0) return null;
        
        const candidateId = candidateRes.rows[0].id;
        const experiences = await pool.query('SELECT * FROM experiences WHERE candidate_id = $1 ORDER BY start_date DESC', [candidateId]);
        const educations = await pool.query('SELECT * FROM educations WHERE candidate_id = $1 ORDER BY start_date DESC', [candidateId]);
        const skills = await pool.query(`
            SELECT s.name, cs.level FROM skills s 
            JOIN candidate_skills cs ON s.id = cs.skill_id 
            WHERE cs.candidate_id = $1`, [candidateId]);

        return {
            ...candidateRes.rows[0],
            experiences: experiences.rows,
            educations: educations.rows,
            skills: skills.rows
        };
    },

    // Gestion des expériences
    addExperience: async (candidateId, data) => {
        const query = `INSERT INTO experiences (candidate_id, job_title, company_name, start_date, end_date, description) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`;
        const res = await pool.query(query, [candidateId, data.job_title, data.company_name, data.start_date, data.end_date, data.description]);
        return res.rows[0];
    },

    // Mise à jour de l'URL du CV
    updateCvUrl: async (userId, cvUrl) => {
        await pool.query('UPDATE candidates SET cv_url = $1 WHERE user_id = $2', [cvUrl, userId]);
    },

    addFavorite: async (candidateId, jobId) => {
        const query = `INSERT INTO favorites (candidate_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`;
        await pool.query(query, [candidateId, jobId]);
    },

    removeFavorite: async (candidateId, jobId) => {
        const query = `DELETE FROM favorites WHERE candidate_id = $1 AND job_id = $2`;
        await pool.query(query, [candidateId, jobId]);
    },

    getFavorites: async (candidateId) => {
        const query = `
            SELECT j.*, c.company_name, c.logo_url 
            FROM jobs j
            JOIN favorites f ON j.id = f.job_id
            JOIN companies c ON j.company_id = c.id
            WHERE f.candidate_id = $1`;
        const res = await pool.query(query, [candidateId]);
        return res.rows;
    }
};



module.exports = Candidate;