const pool = require('../config/db');

exports.logAction = (actionName) => {
    return async (req, res, next) => {
        // On enregistre après que la réponse soit envoyée
        res.on('finish', async () => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                await pool.query(
                    'INSERT INTO system_logs (admin_id, action, target_id) VALUES ($1, $2, $3)',
                    [req.user.id, actionName, req.params.userId || req.params.jobId || null]
                );
            }
        });
        next();
    };
};