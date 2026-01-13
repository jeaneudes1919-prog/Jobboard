import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // 1. Pendant que l'AuthContext vérifie le token, on affiche un loader
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  // 2. Si l'utilisateur n'est pas connecté, on le renvoie au Login
  if (!isAuthenticated) {
    // "state={{ from: location }}" permet de rediriger l'utilisateur vers la page qu'il voulait voir après sa connexion
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Si l'utilisateur est connecté mais n'a pas le bon rôle (ex: Candidat essaie d'aller sur Dashboard Entreprise)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // 4. Tout est bon, on affiche la page protégée
  return children;
};

export default ProtectedRoute;