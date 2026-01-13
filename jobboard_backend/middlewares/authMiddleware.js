const jwt = require('jsonwebtoken');

// 1. Middleware pour vérifier le Token (Authentification)
const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // On récupère le token (après "Bearer ")
            token = req.headers.authorization.split(' ')[1];

            // On vérifie le token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // On ajoute les infos du user à la requête (id, role, etc.)
            req.user = decoded; 

            return next(); // On passe à la suite et on arrête cette fonction ici
        } catch (error) {
            console.error(error);
            return res.status(401).json({ message: 'Non autorisé, token invalide' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Non autorisé, aucun token fourni' });
    }
};

// 2. Middleware pour vérifier le Rôle (Autorisation)
// Renommé en 'restrictTo' pour correspondre à tes routes
const restrictTo = (...roles) => {
    return (req, res, next) => {
        // Sécurité supplémentaire : vérifier si protect a bien fait son travail
        if (!req.user) {
             return res.status(401).json({ message: "Utilisateur non authentifié" });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: "Vous n'avez pas les droits pour effectuer cette action" 
            });
        }
        next();
    };
};

module.exports = { protect, restrictTo };