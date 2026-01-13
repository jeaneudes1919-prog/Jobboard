const pool = require('../config/db'); // Assure-toi que ce chemin est bon
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const crypto = require('crypto');
const mailer = require('../utils/mailer');
// const User = require('../models/userModel'); // On utilise pool directement pour la transaction complexe

// --- SCHÉMA DE VALIDATION (JOI) ---
const registerSchema = Joi.object({
    name: Joi.string().required(), // AJOUTÉ : Indispensable pour ton Frontend
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('candidat', 'entreprise', 'admin').required()
});

// --- INSCRIPTION (REGISTER) ---
exports.register = async (req, res) => {
    // 1. Validation des données entrantes
    const { error } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const client = await pool.connect(); // Connexion pour transaction

    try {
        const { name, email, password, role } = req.body;

        // 2. Vérifier si l'email existe déjà
        const userCheck = await client.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userCheck.rows.length > 0) {
            client.release();
            return res.status(400).json({ message: "Cet email est déjà utilisé." });
        }

        // 3. DÉBUT DE LA TRANSACTION
        await client.query('BEGIN');

        // A. Création de l'utilisateur (Table users)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const userRes = await client.query(
            'INSERT INTO users (email, password, role) VALUES ($1, $2, $3) RETURNING id, email, role',
            [email, hashedPassword, role]
        );
        const newUser = userRes.rows[0];

        // B. Création du profil spécifique (Table candidates OU companies)
        if (role === 'candidat') {
            // On sépare "Jean Dupont" en "Jean" et "Dupont"
            const nameParts = name.trim().split(' ');
            const firstName = nameParts[0];
            const lastName = nameParts.slice(1).join(' ') || ''; // Le reste est le nom de famille

            await client.query(
                'INSERT INTO candidates (user_id, firstname, lastname) VALUES ($1, $2, $3)',
                [newUser.id, firstName, lastName]
            );

        } else if (role === 'entreprise') {
            // On met tout le nom dans company_name
            await client.query(
                'INSERT INTO companies (user_id, company_name) VALUES ($1, $2)',
                [newUser.id, name]
            );
        }

        // 4. VALIDER LA TRANSACTION
        await client.query('COMMIT');

        // 5. Génération du token (Auto-login)
        const token = jwt.sign(
            { id: newUser.id, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({ 
            message: "Compte créé avec succès", 
            token,
            user: { ...newUser, nom: name } 
        });

    } catch (err) {
        await client.query('ROLLBACK'); // Annuler tout en cas d'erreur
        console.error(err);
        res.status(500).json({ error: "Erreur serveur lors de l'inscription" });
    } finally {
        client.release();
    }
};

// --- CONNEXION (LOGIN) ---
// ... imports

exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        
        if (result.rows.length === 0) {
            return res.status(400).json({ message: "Email ou mot de passe incorrect" });
        }

        const user = result.rows[0];

        // --- AJOUT DE LA SÉCURITÉ ICI ---
        if (user.is_blocked) {
            return res.status(403).json({ message: "Votre compte a été bloqué par l'administrateur." });
        }
        // -------------------------------

        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) {
            return res.status(400).json({ message: "Email ou mot de passe incorrect" });
        }

        // Génération du Token
        const token = jwt.sign(
            { id: user.id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' }
        );

        res.json({ token, role: user.role });

    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur serveur");
    }
};

// --- MOT DE PASSE OUBLIÉ ---
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = result.rows[0];

        if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

        const token = crypto.randomBytes(32).toString('hex');
        // Date d'expiration (PostgreSQL attend un format timestamp)
        // const expiry = new Date(Date.now() + 3600000); 

        // Sauvegarder le token en base (Assure-toi que ta table users a ces colonnes)
        await pool.query('UPDATE users SET reset_token = $1, reset_token_expiry = NOW() + interval \'1 hour\' WHERE email = $2', [token, email]);

        const resetUrl = `http://localhost:5173/reset-password/${token}`;
        
        await mailer.sendMail({
            to: email,
            subject: "Réinitialisation de votre mot de passe",
            html: `<p>Cliquez <a href="${resetUrl}">ici</a> pour réinitialiser votre mot de passe. Ce lien expire dans 1h.</p>`
        });

        res.json({ message: "Email de récupération envoyé" });
    } catch (err) { 
        console.error(err);
        res.status(500).json({ error: err.message }); 
    }
};

// --- RESET PASSWORD ---
exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        
        // Vérifier le token et l'expiration
        const result = await pool.query(
            "SELECT * FROM users WHERE reset_token = $1 AND reset_token_expiry > NOW()", 
            [token]
        );
        const user = result.rows[0];

        if (!user) return res.status(400).json({ message: "Token invalide ou expiré" });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        await pool.query(
            "UPDATE users SET password = $1, reset_token = NULL, reset_token_expiry = NULL WHERE id = $2",
            [hashedPassword, user.id]
        );

        res.json({ message: "Mot de passe mis à jour avec succès" });
    } catch (err) { 
        console.error(err);
        res.status(500).json({ error: err.message }); 
    }
};