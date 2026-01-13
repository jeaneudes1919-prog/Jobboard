const pool = require('../config/db');

const Message = {
    send: async (appId, senderId, content) => {
        const query = `INSERT INTO messages (application_id, sender_id, content) VALUES ($1, $2, $3) RETURNING *`;
        const res = await pool.query(query, [appId, senderId, content]);
        return res.rows[0];
    },
    getConversation: async (appId) => {
        const query = `SELECT m.*, u.email as sender_email FROM messages m 
                       JOIN users u ON m.sender_id = u.id 
                       WHERE m.application_id = $1 ORDER BY m.sent_at ASC`;
        const res = await pool.query(query, [appId]);
        return res.rows;
    }
};