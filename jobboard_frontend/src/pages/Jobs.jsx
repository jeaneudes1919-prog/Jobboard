import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; 
import { Search, MapPin, Briefcase, ArrowUpRight, Loader2, Building2 } from 'lucide-react';
import api from '../api/axios'; 
import { motion, AnimatePresence } from 'framer-motion';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ keyword: '', location: '' });

  // URL de base pour les images du backend
  const BASE_URL = 'http://localhost:3000';

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      // On appelle la route de recherche des jobs
      const { data } = await api.get('/jobs/search', { params: filters });
      setJobs(data);
    } catch (err) { 
      console.error("Erreur lors de la récupération des jobs:", err); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 md:px-8 pb-20">
        
        {/* Barre de Recherche */}
        <section className="bg-white p-4 rounded-[2rem] shadow-xl shadow-slate-200/50 mb-12 flex flex-col md:flex-row gap-4 border border-slate-100">
          <div className="flex-1 flex items-center px-6 bg-slate-50 rounded-2xl h-14 md:h-16 border border-transparent focus-within:border-blue-500 transition-all">
            <Search className="text-slate-400 mr-3" size={20} />
            <input 
              type="text" 
              placeholder="Métier, compétences, mot-clé..." 
              className="bg-transparent w-full outline-none font-medium text-slate-700"
              value={filters.keyword}
              onChange={(e) => setFilters({...filters, keyword: e.target.value})}
            />
          </div>
          <div className="flex-1 flex items-center px-6 bg-slate-50 rounded-2xl h-14 md:h-16 border border-transparent focus-within:border-blue-500 transition-all">
            <MapPin className="text-slate-400 mr-3" size={20} />
            <input 
              type="text" 
              placeholder="Ville, région ou Télétravail" 
              className="bg-transparent w-full outline-none font-medium text-slate-700"
              value={filters.location}
              onChange={(e) => setFilters({...filters, location: e.target.value})}
            />
          </div>
          <button 
            onClick={fetchJobs}
            className="bg-slate-900 text-white px-10 h-14 md:h-16 rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-lg active:scale-95"
          >
            Rechercher
          </button>
        </section>

        {/* Liste des Offres */}
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Briefcase className="text-blue-600" /> 
              {loading ? "Recherche en cours..." : `Offres d'emploi (${jobs.length})`}
            </h2>
            
            <AnimatePresence mode='wait'>
              {loading ? (
                <div className="flex flex-col items-center py-20 gap-4">
                  <Loader2 className="animate-spin text-blue-600" size={40} />
                  <p className="text-slate-500 font-medium">Chargement des meilleures offres...</p>
                </div>
              ) : jobs.length > 0 ? (
                <div className="space-y-6">
                  {jobs.map((job, i) => (
                    <motion.div 
                      key={job.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 hover:border-blue-200 hover:shadow-2xl transition-all group cursor-pointer relative"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex gap-5">
                          {/* Logo de l'entreprise */}
                          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center font-bold text-2xl text-slate-400 overflow-hidden border border-slate-100">
                            {job.logo_url ? (
                              <img src={`${BASE_URL}${job.logo_url}`} alt={job.company_name} className="w-full h-full object-contain p-2" />
                            ) : (
                              /* PROTECTION ICI : On utilise ?. pour éviter le crash si company_name est null */
                              <span className="uppercase text-blue-600">
                                {job.company_name?.[0] || <Building2 size={24} />}
                              </span>
                            )}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {job.title}
                            </h3>
                            <p className="text-blue-600 font-bold">{job.company_name || "Entreprise"}</p>
                          </div>
                        </div>
                        <Link 
                          to={`/offres/${job.id}`} 
                          className="p-3 bg-slate-50 rounded-full group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm"
                        >
                          <ArrowUpRight size={20} />
                        </Link>
                      </div>
                      
                      <div className="flex flex-wrap gap-3 text-sm mb-2">
                        <span className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full font-bold">
                          {job.contract_type}
                        </span>
                        <span className="px-4 py-2 bg-slate-50 text-slate-600 rounded-full font-bold flex items-center gap-1">
                          <MapPin size={14}/> {job.location}
                        </span>
                        <span className="px-4 py-2 bg-green-50 text-green-600 rounded-full font-bold">
                          {job.salary_max ? `${(job.salary_max / 1000).toFixed(0)}k€` : "Salaire N/C"}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="bg-white p-12 rounded-[2rem] text-center border border-dashed border-slate-200"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <Search size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Aucun résultat trouvé</h3>
                  <p className="text-slate-500">Essayez de modifier vos mots-clés ou votre localisation.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar / Alerte */}
          <aside className="hidden lg:block">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white sticky top-28">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
                <Briefcase size={24} />
              </div>
              <h3 className="text-2xl font-bold mb-4">Alerte Emploi 🚀</h3>
              <p className="text-slate-400 mb-8 leading-relaxed">
                Ne ratez plus aucune opportunité. Nous vous envoyons les jobs qui matchent avec votre profil.
              </p>
              <Link to="/register" className="block w-full text-center bg-white text-slate-900 py-4 rounded-2xl font-bold hover:bg-blue-50 transition-all shadow-lg shadow-white/5">
                M'abonner aux alertes
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Jobs;