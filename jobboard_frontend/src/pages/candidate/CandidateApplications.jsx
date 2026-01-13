import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Calendar, MapPin, Eye, MessageSquare, Building2, Briefcase } from 'lucide-react';

const CandidateApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // URL pour afficher les images du backend
  const BASE_URL = 'http://localhost:3000';

  // --- CHARGEMENT DES DONNÉES ---
  useEffect(() => {
    const fetchApps = async () => {
      try {
        const { data } = await api.get('/candidates/applications');
        setApplications(data);
      } catch (error) {
        console.error("Erreur chargement candidatures", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  // --- STYLE DES BADGES ---
  const getStatusStyle = (status) => {
    switch(status) {
        case 'interview': return "bg-orange-50 text-orange-600 border-orange-100";
        case 'rejected': return "bg-red-50 text-red-600 border-red-100";
        case 'hired': return "bg-green-50 text-green-600 border-green-100";
        case 'viewed': return "bg-blue-50 text-blue-600 border-blue-100";
        default: return "bg-slate-50 text-slate-600 border-slate-100"; // 'sent'
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
        case 'interview': return "Entretien";
        case 'rejected': return "Refusé";
        case 'hired': return "Embauché 🎉";
        case 'viewed': return "Vue";
        default: return "Envoyée";
    }
  };

  const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  };

  // --- FILTRAGE ---
  const filteredApps = applications.filter(app => {
    const matchesSearch = app.job_title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || app.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <DashboardLayout role="candidat">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
            <h1 className="text-3xl font-black text-slate-900">Mes Candidatures</h1>
            <p className="text-slate-500 font-medium">Suivez l'avancement de vos processus de recrutement.</p>
        </div>
        
        <div className="flex gap-2">
            <div className="relative">
                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Rechercher..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500/20 outline-none w-full md:w-64"
                />
            </div>
            <select 
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none cursor-pointer"
            >
                <option value="all">Tout voir</option>
                <option value="sent">Envoyées</option>
                <option value="viewed">Vues</option>
                <option value="interview">Entretiens</option>
                <option value="rejected">Refusées</option>
            </select>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
             // SKELETON LOADER
             [1,2,3].map(i => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 flex gap-4">
                    <div className="w-14 h-14 bg-slate-100 rounded-xl animate-pulse"></div>
                    <div className="space-y-2 w-full">
                        <div className="h-4 w-1/3 bg-slate-100 rounded animate-pulse"></div>
                        <div className="h-3 w-1/4 bg-slate-100 rounded animate-pulse"></div>
                    </div>
                </div>
             ))
        ) : (
            <AnimatePresence>
                {filteredApps.map((app, i) => (
                    <motion.div 
                        key={app.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                        <div className="flex items-center gap-4">
                            {/* LOGO ENTREPRISE */}
                            <div className="w-14 h-14 bg-white border border-slate-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                                {app.logo_url ? (
                                    <img src={`${BASE_URL}${app.logo_url}`} alt={app.company_name} className="w-full h-full object-contain p-1" />
                                ) : (
                                    <Building2 className="text-slate-300" size={24} />
                                )}
                            </div>

                            <div>
                                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{app.job_title}</h3>
                                <div className="flex items-center gap-3 text-sm text-slate-500 font-medium mt-1">
                                    <span className="flex items-center gap-1 font-bold text-slate-700">{app.company_name}</span>
                                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                    <span className="flex items-center gap-1"><MapPin size={14}/> {app.location}</span>
                                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                    <span className="flex items-center gap-1"><Calendar size={14}/> {formatDate(app.applied_at)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 md:gap-8 justify-between md:justify-end w-full md:w-auto">
                            <span className={`px-4 py-1.5 rounded-full text-xs font-black border uppercase tracking-wider ${getStatusStyle(app.status)}`}>
                                {getStatusLabel(app.status)}
                            </span>
                            
                            <div className="flex gap-2">
                                <button className="p-2 text-slate-400 hover:bg-slate-50 hover:text-blue-600 rounded-lg transition-colors" title="Voir l'offre">
                                    <Eye size={20} />
                                </button>
                                <button className="p-2 text-slate-400 hover:bg-slate-50 hover:text-blue-600 rounded-lg transition-colors" title="Contacter">
                                    <MessageSquare size={20} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        )}
        
        {!loading && filteredApps.length === 0 && (
            <div className="text-center py-20 bg-slate-50 rounded-[2rem]">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 shadow-sm">
                    <Briefcase size={32} />
                </div>
                <h3 className="text-slate-900 font-bold mb-1">Aucune candidature trouvée</h3>
                <p className="text-slate-500 text-sm mb-6">Vous n'avez pas encore postulé ou vos filtres sont trop stricts.</p>
                {filter === 'all' && (
                    <a href="/offres" className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-blue-600 transition-colors">
                        Trouver un job
                    </a>
                )}
            </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CandidateApplications;