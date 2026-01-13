import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Briefcase, ArrowRight, Loader2, Building2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Register = () => {
  const [role, setRole] = useState('candidat'); // 'candidat' ou 'entreprise'
  
  // CORRECTION 1 : 'nom' devient 'name' ici
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // 1. Inscription
      await api.post('/auth/register', { 
        ...formData, 
        role 
      });

      toast.success("Compte créé avec succès ! Connexion en cours...");

      // 2. Auto-login immédiat
      const loginResult = await login(formData.email, formData.password);
      
      if (loginResult.success) {
        navigate(role === 'entreprise' ? '/dashboard-entreprise' : '/dashboard-candidat');
      }

    } catch (error) {
      console.error(error);
      // Affiche le message précis du backend si possible
      const message = error.response?.data?.error || error.response?.data?.message || "Erreur lors de l'inscription";
      toast.error(message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* --- GAUCHE : VISUEL --- */}
      <div className="hidden lg:flex w-1/2 bg-blue-600 relative overflow-hidden items-center justify-center p-12">
         {/* Pattern de fond */}
         <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
         <div className="relative z-10 text-center text-white max-w-lg">
             <h2 className="text-5xl font-black mb-6">Construisez le futur.</h2>
             <p className="text-xl text-blue-100 font-medium">Que vous cherchiez le job de vos rêves ou le talent rare, tout commence ici.</p>
         </div>
      </div>

      {/* --- DROITE : FORMULAIRE --- */}
      <motion.div 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full lg:w-1/2 flex flex-col justify-center px-8 md:px-24 py-12"
      >
        <div className="max-w-md w-full mx-auto">
            <h1 className="text-3xl font-black text-slate-900 mb-2">Créer un compte</h1>
            <p className="text-slate-500 mb-8">Ça prend moins de 2 minutes.</p>

            {/* SÉLECTEUR DE RÔLE */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-8 relative">
                <button 
                    type="button"
                    onClick={() => setRole('candidat')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all relative z-10 ${role === 'candidat' ? 'text-slate-900 shadow-sm bg-white' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <User size={18} /> Je suis un Talent
                </button>
                <button 
                    type="button"
                    onClick={() => setRole('entreprise')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all relative z-10 ${role === 'entreprise' ? 'text-blue-600 shadow-sm bg-white' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <Building2 size={18} /> Je recrute
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Nom complet */}
                <div className="relative group">
                    <User className="absolute left-4 top-3.5 text-slate-400" size={20} />
                    <input 
                        type="text" 
                        // CORRECTION 2 : 'name' ici pour l'attribut HTML
                        name="name" 
                        required
                        // CORRECTION 3 : formData.name ici pour la valeur
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                        placeholder={role === 'entreprise' ? "Nom de votre entreprise" : "Votre nom complet"}
                    />
                </div>

                {/* Email */}
                <div className="relative group">
                    <Mail className="absolute left-4 top-3.5 text-slate-400" size={20} />
                    <input 
                        type="email" 
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                        placeholder="Email professionnel"
                    />
                </div>

                {/* Password */}
                <div className="relative group">
                    <Lock className="absolute left-4 top-3.5 text-slate-400" size={20} />
                    <input 
                        type="password" 
                        name="password"
                        required
                        minLength={6}
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                        placeholder="Mot de passe (6+ caractères)"
                    />
                </div>

                <div className="flex items-start gap-3 mt-4">
                    <input type="checkbox" required className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300" />
                    <p className="text-xs text-slate-500 leading-relaxed">
                        En créant un compte, j'accepte les <a href="#" className="underline decoration-slate-300 underline-offset-2">Conditions Générales</a> et la <a href="#" className="underline decoration-slate-300 underline-offset-2">Politique de Confidentialité</a> de JobMaster.
                    </p>
                </div>

                <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-slate-900 hover:bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70"
                >
                    {isLoading ? <Loader2 className="animate-spin" /> : <>Créer mon compte <ArrowRight size={20} /></>}
                </button>
            </form>

            <p className="mt-8 text-center text-slate-500 font-medium text-sm">
                Déjà inscrit ?{' '}
                <Link to="/login" className="text-blue-600 font-bold hover:underline">Se connecter</Link>
            </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;