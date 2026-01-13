import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, LayoutDashboard, FileText, Heart, Bell, 
  Briefcase, Users, ShieldCheck, Activity, PlusCircle, X 
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Définition des menus
  let menuTitle = "";
  let links = [];

  if (user?.role === 'admin') {
    menuTitle = "Administration";
    links = [
      { label: "Vue d'ensemble", path: "/admin", icon: Activity },
      { label: "Utilisateurs", path: "/admin/users", icon: Users },
      { label: "Modération Offres", path: "/admin/jobs", icon: ShieldCheck },
    ];
  } else if (user?.role === 'entreprise') {
    menuTitle = "Espace Recruteur";
    links = [
      { label: "Tableau de bord", path: "/dashboard-entreprise", icon: LayoutDashboard },
      { label: "Gérer les offres", path: "/entreprise/offres", icon: Briefcase },
      { label: "Publier une offre", path: "/entreprise/publier", icon: PlusCircle },
      { label: "Profil Entreprise", path: "/entreprise/profil", icon: Users },
    ];
  } else {
    menuTitle = "Espace Candidat";
    links = [
      { label: "Tableau de bord", path: "/dashboard-candidat", icon: LayoutDashboard },
      { label: "Mon CV", path: "/candidat/cv", icon: FileText },
      { label: "Mes candidatures", path: "/candidat/applications", icon: Briefcase },
      { label: "Favoris", path: "/candidat/favoris", icon: Heart },
      { label: "Alertes emploi", path: "/candidat/alertes", icon: Bell },
    ];
  }

  return (
    <>
      {/* OVERLAY MOBILE (Fond noir transparent) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        ></div>
      )}

      {/* SIDEBAR */}
      <aside 
        className={`fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-100 flex flex-col z-50 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* HEADER */}
        <div className="h-20 flex items-center justify-between px-8 border-b border-slate-50">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-sm">J</div>
             <span className="font-bold text-lg text-slate-900 tracking-tight">JobMaster<span className="text-blue-600">.</span></span>
          </div>
          {/* BOUTON FERMER (Mobile seulement) */}
          <button onClick={onClose} className="lg:hidden p-2 text-slate-400 hover:text-red-500">
            <X size={24} />
          </button>
        </div>

        {/* LIENS */}
        <div className="flex-1 overflow-y-auto py-8 px-4 space-y-1">
          <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">{menuTitle}</p>
          
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => onClose()} // Ferme le menu sur mobile quand on clique
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all group relative
                  ${isActive 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }
                `}
              >
                {({ isActive }) => (
                  <>
                    <Icon size={20} className={isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-900'} />
                    {link.label}
                    {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-600 rounded-l-full" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-slate-50">
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors text-sm font-bold"
          >
            <LogOut size={18} /> Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;