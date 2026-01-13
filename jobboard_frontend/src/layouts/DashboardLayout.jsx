import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, FileText, Briefcase, Heart, Bell, Settings, LogOut, 
  PlusCircle, Building2, Users, Shield, Activity, FileCheck, Menu, X, Search 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
// --- IMPORT DU COMPOSANT DYNAMIQUE ---
import NotificationBell from '../components/NotificationBell';

const DashboardLayout = ({ children, role }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- CONFIGURATION DES MENUS ---
  const menus = {
    candidat: [
      { label: "Vue d'ensemble", path: "/dashboard-candidat", icon: LayoutDashboard },
      { label: "Mes Candidatures", path: "/candidat/applications", icon: Briefcase },
      { label: "Mon CV & Profil", path: "/candidat/cv", icon: FileText },
      { label: "Offres favorites", path: "/candidat/favoris", icon: Heart },
      { label: "Alertes Jobs", path: "/candidat/alertes", icon: Bell },
    ],
    entreprise: [
      { label: "Tableau de bord", path: "/dashboard-entreprise", icon: LayoutDashboard },
      { label: "Publier une offre", path: "/entreprise/publier", icon: PlusCircle },
      { label: "Gérer mes offres", path: "/entreprise/offres", icon: Briefcase },
      { label: "Page Entreprise", path: "/entreprise/profil", icon: Building2 },
    ],
    admin: [
      { label: "Vue d'ensemble", path: "/admin", icon: Activity },
      { label: "Utilisateurs", path: "/admin/users", icon: Users },
      { label: "Modération", path: "/admin/jobs", icon: FileCheck },
      { label: "Logs Système", path: "/admin/logs", icon: Shield },
    ]
  };

  const links = menus[role] || menus['candidat'];
  const userLabel = role === 'admin' ? 'Administrateur' : role === 'entreprise' ? 'Recruteur' : 'Candidat';

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-100">
      {/* Logo Area */}
      <div className="h-24 flex items-center px-8 border-b border-slate-50">
        <Link to="/" className="flex items-center gap-2 group">
           <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-lg group-hover:rotate-12 transition-transform">J</div>
           <span className="font-black text-xl text-slate-900 tracking-tight">JobMaster<span className="text-blue-600">.</span></span>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-8 px-4 space-y-1">
        <p className="px-4 text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Espace {userLabel}</p>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all relative group ${
                isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-900'} />
              {link.label}
              {isActive && <motion.div layoutId="active-pill" className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-blue-600 rounded-l-full" />}
            </Link>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-50 bg-slate-50/50">
        <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-bold text-slate-700 shadow-sm border border-slate-200">
                {user?.nom?.[0] || 'U'}
            </div>
            <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-900 truncate">{user?.nom || 'Utilisateur'}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
        </div>
        <button 
          onClick={logout} 
          className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors text-sm font-bold"
        >
          <LogOut size={18} /> Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden lg:block w-72 fixed inset-y-0 z-50">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />
            <motion.div 
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 z-50 bg-white lg:hidden"
            >
               <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 lg:ml-72 min-h-screen flex flex-col">
        <header className="h-20 px-8 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-slate-100 lg:bg-transparent lg:border-none">
            <div className="flex items-center gap-4">
                <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 text-slate-600 bg-white rounded-lg border border-slate-200 shadow-sm">
                    <Menu size={20} />
                </button>
                <h2 className="hidden md:block text-slate-400 font-medium text-sm">
                    {userLabel} <span className="mx-2">/</span> <span className="text-slate-900 font-bold">{links.find(l => l.path === location.pathname)?.label || 'Dashboard'}</span>
                </h2>
            </div>

            <div className="flex items-center gap-4">
                {/* --- LA PARTIE MODIFIÉE EST ICI --- */}
                <NotificationBell />
            </div>
        </header>

        <div className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
            {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;