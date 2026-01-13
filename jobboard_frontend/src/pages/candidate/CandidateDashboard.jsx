import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios'; // Ton axios configuré
import { motion } from 'framer-motion';
import { TrendingUp, Eye, Briefcase, Clock, ArrowRight, CheckCircle, XCircle, ChevronRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const CandidateDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    stats: { applications: 0, favorites: 0, completion: 0, views: 0 },
    recentApplications: []
  });

  // --- CHARGEMENT DES DONNÉES ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/candidates/dashboard');
        setData(response.data);
      } catch (error) {
        console.error("Erreur dashboard", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Helpers pour le style des status
  const getStatusBadge = (status) => {
    switch(status) {
        case 'interview': return <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold flex items-center gap-1"><Clock size={12}/> Entretien</span>;
        case 'rejected': return <span className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold flex items-center gap-1"><XCircle size={12}/> Refusé</span>;
        default: return <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold flex items-center gap-1"><CheckCircle size={12}/> Envoyé</span>;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  return (
    <DashboardLayout role="candidat">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        
        {/* --- STATS GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {/* Carte 1 : Candidatures */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Briefcase size={24} />
                    </div>
                </div>
                {loading ? <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mb-1"></div> : 
                    <h3 className="text-3xl font-black text-slate-900 mb-1">{data.stats.applications}</h3>
                }
                <p className="text-slate-500 text-sm font-bold">Candidatures envoyées</p>
            </div>

            {/* Carte 2 : Favoris */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center">
                        <Heart size={24} />
                    </div>
                </div>
                {loading ? <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mb-1"></div> : 
                    <h3 className="text-3xl font-black text-slate-900 mb-1">{data.stats.favorites}</h3>
                }
                <p className="text-slate-500 text-sm font-bold">Offres sauvegardées</p>
            </div>

            {/* Carte 3 : Complétion Profil */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${data.stats.completion === 100 ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                        <TrendingUp size={24} />
                    </div>
                    <span className="text-xs font-bold bg-slate-50 px-2 py-1 rounded-lg text-slate-500">Qualité</span>
                </div>
                {loading ? <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mb-1"></div> : 
                    <h3 className="text-3xl font-black text-slate-900 mb-1">{data.stats.completion}%</h3>
                }
                <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }} animate={{ width: `${data.stats.completion}%` }} 
                        className={`h-full rounded-full ${data.stats.completion === 100 ? 'bg-green-500' : 'bg-orange-500'}`}
                    />
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* --- LEFT COLUMN: RECENT APPLICATIONS --- */}
            <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-slate-900">Candidatures récentes</h2>
                        <Link to="/candidat/applications" className="text-blue-600 text-sm font-bold hover:underline">Tout voir</Link>
                    </div>
                    
                    <div className="space-y-4">
                        {loading ? (
                             // SKELETON LOADER
                             [1, 2].map(i => (
                                <div key={i} className="flex justify-between p-4 border border-slate-100 rounded-2xl">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 bg-slate-100 rounded-xl animate-pulse"></div>
                                        <div className="space-y-2">
                                            <div className="h-4 w-32 bg-slate-100 rounded animate-pulse"></div>
                                            <div className="h-3 w-20 bg-slate-100 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                </div>
                             ))
                        ) : data.recentApplications.length > 0 ? (
                            data.recentApplications.map((app) => (
                                <div key={app.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100 group cursor-pointer">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center font-bold text-lg">
                                            {app.company_name ? app.company_name[0] : 'C'}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{app.job_title}</h4>
                                            <p className="text-sm text-slate-500 font-medium">{app.company_name} • {formatDate(app.applied_at)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {getStatusBadge(app.status)}
                                        <ChevronRight size={18} className="text-slate-300" />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-slate-400">
                                <p>Aucune candidature récente.</p>
                                <Link to="/offres" className="text-blue-600 font-bold text-sm mt-2 inline-block">Explorer les jobs</Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* --- SUGGESTED JOBS BANNER --- */}
                {data.stats.completion < 100 && (
                    <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden">
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold mb-2">Profil complété à {data.stats.completion}%</h3>
                                <p className="text-slate-400 text-sm mb-6 max-w-md">Ajoutez votre CV et vos compétences pour apparaître en tête des recherches.</p>
                                <Link to="/candidat/cv" className="bg-white text-slate-900 px-6 py-3 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors inline-block">
                                    Compléter mon profil
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* --- RIGHT COLUMN: NOTIFICATIONS --- */}
            <div className="space-y-8">
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                    <h3 className="font-bold text-slate-900 mb-4">À faire</h3>
                    <div className="space-y-4">
                        {data.stats.completion < 100 && (
                            <div className="flex gap-3 items-start">
                                <div className="mt-1 w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                                <p className="text-sm text-slate-600 font-medium">Finir de remplir votre profil.</p>
                            </div>
                        )}
                         <div className="flex gap-3 items-start">
                             <div className="mt-1 w-2 h-2 bg-purple-500 rounded-full flex-shrink-0"></div>
                             <p className="text-sm text-slate-600 font-medium">Consulter les nouvelles offres React.</p>
                         </div>
                    </div>
                </div>
            </div>
        </div>

      </motion.div>
    </DashboardLayout>
  );
};

export default CandidateDashboard;