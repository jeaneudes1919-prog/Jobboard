import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Building2, ArrowRight, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ email: '', password: '', role: 'candidat' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const endpoint = isLogin ? '/auth/login' : '/auth/register';
        
        try {
            const { data } = await api.post(endpoint, formData);
            if (isLogin) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                toast.success(`Bienvenue, ${data.user.email} !`, {
                    style: { borderRadius: '10px', background: '#1e293b', color: '#fff' }
                });
                // Redirection selon le rôle
                navigate(data.user.role === 'entreprise' ? '/dashboard-entreprise' : '/offres');
            } else {
                toast.success("Compte créé ! Connectez-vous.");
                setIsLogin(true);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || "Une erreur est survenue");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50">
            {/* Côté Gauche : Visuel & Message */}
            <motion.div 
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="hidden lg:flex w-1/2 bg-slate-900 p-12 flex-col justify-between relative overflow-hidden"
            >
                <div className="relative z-10">
                    <div className="text-white text-2xl font-bold mb-12 flex items-center gap-2">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">J</div>
                        JobMaster
                    </div>
                    <h2 className="text-5xl font-bold text-white leading-tight">
                        {isLogin ? "Ravi de vous revoir parmi nous." : "Commencez votre nouvelle aventure ici."}
                    </h2>
                </div>
                <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-600 rounded-full blur-[120px] opacity-20"></div>
            </motion.div>

            {/* Côté Droit : Formulaire */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <motion.div 
                    layout
                    className="max-w-md w-full bg-white rounded-3xl p-10 shadow-xl shadow-slate-200 border border-slate-100"
                >
                    <div className="mb-8">
                        <h3 className="text-3xl font-bold text-slate-900 mb-2">
                            {isLogin ? "Connexion" : "Inscription"}
                        </h3>
                        <p className="text-slate-500">Entrez vos détails pour continuer.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <AnimatePresence mode="wait">
                            {!isLogin && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="flex gap-4 p-1 bg-slate-100 rounded-2xl mb-4"
                                >
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({...formData, role: 'candidat'})}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${formData.role === 'candidat' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
                                    >
                                        <User size={18}/> Candidat
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({...formData, role: 'entreprise'})}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${formData.role === 'entreprise' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
                                    >
                                        <Building2 size={18}/> Entreprise
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input 
                                type="email" required
                                placeholder="Email professionnel"
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 ring-blue-500/20 outline-none transition-all"
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input 
                                type="password" required
                                placeholder="Mot de passe"
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 ring-blue-500/20 outline-none transition-all"
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                            />
                        </div>

                        <button 
                            disabled={loading}
                            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-[0.98]"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : (isLogin ? "Se connecter" : "Créer mon compte")}
                            <ArrowRight size={18} />
                        </button>
                    </form>

                    <div className="mt-8 text-center">
                        <button 
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-blue-600 font-semibold hover:underline"
                        >
                            {isLogin ? "Pas encore de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Auth;