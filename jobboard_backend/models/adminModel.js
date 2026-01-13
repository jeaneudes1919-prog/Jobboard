const pool = require('../config/db');

const Admin = {
    // 22. Dashboard Global : KPI
    getStats: async () => {
        const queries = {
            totalUsers: "SELECT COUNT(*) FROM users",
            totalJobs: "SELECT COUNT(*) FROM jobs WHERE status = 'open'",
            newApplications: "SELECT COUNT(*) FROM applications WHERE applied_at > NOW() - INTERVAL '7 days'",
            usersByRole: "SELECT role, COUNT(*) FROM users GROUP BY role"
        };
        
        const stats = {};
        for (const [key, sql] of Object.entries(queries)) {
            const res = await pool.query(sql);
            stats[key] = res.rows;
        }
        return stats;
    },

    // 23. Modération des Offres (Validation)
    // Note: On ajoute une colonne 'is_validated' à la table jobs si besoin
    validateJob: async (jobId, isValidated) => {
        const status = isValidated ? 'open' : 'rejected';
        const query = `UPDATE jobs SET status = $1 WHERE id = $2 RETURNING *`;
        const res = await pool.query(query, [status, jobId]);
        return res.rows[0];
    },

    // 24. Gestion des Utilisateurs : Bannir/Bloquer
    updateUserStatus: async (userId, isBlocked) => {
        // On peut ajouter une colonne 'is_blocked' à la table users
        const query = `UPDATE users SET is_verified = $1 WHERE id = $2 RETURNING id, email, is_verified`;
        const res = await pool.query(query, [!isBlocked, userId]);
        return res.rows[0];
    },

    // 25. Gestion des Référentiels (Skills / Categories)
    addReferenceSkill: async (skillName) => {
        const query = `INSERT INTO skills (name) VALUES ($1) ON CONFLICT DO NOTHING RETURNING *`;
        const res = await pool.query(query, [skillName]);
        return res.rows[0];
    }
};

module.exports = Admin;