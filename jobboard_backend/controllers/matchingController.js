exports.getMatchingJobs = async (req, res) => {
    try {
        const userId = req.user.id;
        const query = `
            SELECT j.*, COUNT(cs.skill_id) as matching_skills_count
            FROM jobs j
            JOIN job_skills js ON j.id = js.job_id
            JOIN candidate_skills cs ON js.skill_id = cs.skill_id
            JOIN candidates c ON cs.candidate_id = c.id
            WHERE c.user_id = $1
            GROUP BY j.id
            ORDER BY matching_skills_count DESC
            LIMIT 5;
        `;
        const result = await pool.query(query, [userId]);
        res.json({ recommended_jobs: result.rows });
    } catch (err) { res.status(500).json({ error: err.message }); }
};