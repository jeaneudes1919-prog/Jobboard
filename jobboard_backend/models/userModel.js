const pool = require('../config/db');

const User = {
    // Créer un utilisateur
    create: async (email, hashedPassword, role) => {
        const query = `
            INSERT INTO users (email, password, role)
            VALUES ($1, $2, $3)
            RETURNING id, email, role, created_at;
        `;
        const values = [email, hashedPassword, role];
        const res = await pool.query(query, values);
        return res.rows[0];
    },

    // Trouver par email
    findByEmail: async (email) => {
        const query = 'SELECT * FROM users WHERE email = $1';
        const res = await pool.query(query, [email]);
        return res.rows[0];
    },

    // Trouver par ID
    findById: async (id) => {
        const query = 'SELECT id, email, role, is_verified FROM users WHERE id = $1';
        const res = await pool.query(query, [id]);
        return res.rows[0];
    }
};

// Ajoute ces méthodes à l'objet User existant :
User.updateResetToken = async (email, token, expiry) => {
    const query = 'UPDATE users SET reset_token = $1, reset_token_expiry = $2 WHERE email = $3';
    await pool.query(query, [token, expiry, email]);
};

User.findByResetToken = async (token) => {
    const query = 'SELECT * FROM users WHERE reset_token = $1 AND reset_token_expiry > NOW()';
    const res = await pool.query(query, [token]);
    return res.rows[0];
};

User.updatePassword = async (userId, newPassword) => {
    const query = 'UPDATE users SET password = $1, reset_token = NULL, reset_token_expiry = NULL WHERE id = $2';
    await pool.query(query, [newPassword, userId]);
};

User.verifyEmail = async (userId) => {
    await pool.query('UPDATE users SET is_verified = TRUE WHERE id = $1', [userId]);
};

module.exports = User;