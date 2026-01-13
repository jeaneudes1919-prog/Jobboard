const mailer = require('./mailer');

exports.checkAndSendAlerts = async (newJob) => {
    // Cette fonction serait appelée dès qu'une entreprise publie une offre
    const query = `
        SELECT u.email FROM users u
        JOIN candidates c ON u.id = c.user_id
        JOIN job_alerts ja ON c.id = ja.candidate_id
        WHERE (ja.keyword ILIKE $1 OR $1 ILIKE ja.keyword) AND ja.location = $2`;
    
    const { rows } = await pool.query(query, [`%${newJob.title}%`, newJob.location]);
    
    rows.forEach(user => {
        mailer.sendMail({
            to: user.email,
            subject: "Nouvelle alerte emploi !",
            text: `Une nouvelle offre correspond à vos critères : ${newJob.title} à ${newJob.location}`
        });
    });
};