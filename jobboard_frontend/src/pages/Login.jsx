import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Appel de la fonction login du Context
    const result = await login(formData.email, formData.password);
    
    setIsLoading(false);

    if (result.success) {
      // Redirection intelligente basée sur le rôle
      if (result.role === 'entreprise') {
        navigate('/dashboard-entreprise');
      } else if (result.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard-candidat');
      }
    }
    // Si échec, le toast est déjà géré dans le AuthContext
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* --- CÔTÉ GAUCHE : FORMULAIRE --- */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full lg:w-1/2 flex flex-col justify-center px-8 md:px-24 lg:px-32 py-12"
      >
        <div className="mb-10">
          <Link to="/" className="flex items-center gap-2 mb-8 group w-max">
            <div className="w-8 h-8 bg-slate-900 text-white rounded-lg flex items-center justify-center font-bold text-sm">J</div>
            <span className="font-bold text-slate-900 group-hover:text-primary transition-colors">Retour</span>
          </Link>
          <h1 className="text-4xl font-black text-slate-900 mb-2">Bon retour 👋</h1>
          <p className="text-slate-500 font-medium">Entrez vos coordonnées pour accéder à votre espace.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Input */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Email professionnel</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
              <input 
                type="email" 
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="nom@exemple.com"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-bold text-slate-700">Mot de passe</label>
              <a href="#" className="text-xs font-bold text-primary hover:underline">Oublié ?</a>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
              <input 
                type="password" 
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-slate-900 hover:bg-primary text-white font-bold py-4 rounded-xl shadow-lg shadow-slate-900/10 hover:shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <>Se connecter <ArrowRight size={20} /></>}
          </button>
        </form>

        <p className="mt-8 text-center text-slate-500 font-medium text-sm">
          Pas encore de compte ?{' '}
          <Link to="/register" className="text-primary font-bold hover:underline">Créer un compte</Link>
        </p>
      </motion.div>

      {/* --- CÔTÉ DROIT : VISUEL (Caché sur mobile) --- */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center p-12">
        {/* Background Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/30 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative z-10 max-w-md text-white">
            <div className="mb-8 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10">
                <div className="flex gap-1 mb-4">
                    {[1,2,3,4,5].map(i => <span key={i} className="text-yellow-400">★</span>)}
                </div>
                <p className="text-lg italic leading-relaxed text-slate-200">"Grâce à JobMaster, nous avons recruté notre CTO en moins de 10 jours. L'interface est un pur bonheur à utiliser."</p>
                <div className="mt-6 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center font-bold">S</div>
                    <div>
                        <div className="font-bold">Sarah Connor</div>
                        <div className="text-sm text-slate-400">HR Director @ SkyNet</div>
                    </div>
                </div>
            </div>
            <h2 className="text-3xl font-bold">Rejoignez l'élite de la tech.</h2>
        </div>
      </div>
    </div>
  );
};

export default Login;