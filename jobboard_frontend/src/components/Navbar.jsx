import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  // --- LOGIQUE CRITIQUE DE DISPARITION ---
  // Liste des préfixes de routes où cette Navbar DOIT DISPARAÎTRE
  const hiddenPrefixes = [
    '/dashboard', 
    '/candidat', 
    '/entreprise', 
    '/admin'
  ];

  // Si l'URL actuelle commence par l'un de ces mots, on ne rend RIEN (null)
  const shouldHide = hiddenPrefixes.some(prefix => location.pathname.startsWith(prefix));

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // C'est ici que la magie opère :
  if (shouldHide) return null; 

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled || location.pathname !== '/' ? 'bg-white/90 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform">J</div>
          <span className={`text-xl font-bold tracking-tight ${scrolled || location.pathname !== '/' ? 'text-slate-900' : 'text-slate-900'}`}>
            Job<span className="text-blue-600">Master</span>.
          </span>
        </Link>

        {/* LINKS DESKTOP */}
        <div className="hidden md:flex items-center gap-8 font-medium text-sm text-slate-600">
          <Link to="/offres" className="hover:text-blue-600 transition-colors">Offres</Link>
          {/* Tu peux ajouter la page Entreprises ici si tu l'as créée */}
          {/* <Link to="/entreprises" className="hover:text-blue-600 transition-colors">Entreprises</Link> */}
          
          {isAuthenticated ? (
            <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
              <Link 
                to={user.role === 'admin' ? '/admin' : user.role === 'entreprise' ? '/dashboard-entreprise' : '/dashboard-candidat'} 
                className="flex items-center gap-2 text-slate-900 font-bold hover:text-blue-600"
              >
                <User size={18} /> Mon Espace
              </Link>
              <button onClick={logout} className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition-colors">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="px-4 py-2 hover:bg-slate-100 rounded-lg transition-all font-bold">Connexion</Link>
              <Link to="/register" className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-600 transition-all shadow-lg shadow-blue-900/10 flex items-center gap-2">
                Commencer <ChevronRight size={16} />
              </Link>
            </div>
          )}
        </div>

        {/* MOBILE TOGGLE */}
        <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden text-slate-900">
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileMenu && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white border-b border-slate-100 overflow-hidden shadow-xl"
          >
            <div className="p-6 flex flex-col gap-4 font-medium text-slate-600">
              <Link to="/offres" onClick={() => setMobileMenu(false)}>Offres</Link>
              <hr className="border-slate-100"/>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard-candidat" className="text-blue-600 font-bold flex items-center gap-2">
                    <User size={18}/> Mon Dashboard
                  </Link>
                  <button onClick={logout} className="text-red-500 text-left font-bold flex items-center gap-2">
                    <LogOut size={18}/> Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="font-bold">Connexion</Link>
                  <Link to="/register" className="text-blue-600 font-bold">S'inscrire</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;