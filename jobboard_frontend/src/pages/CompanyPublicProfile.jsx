import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { 
  Globe, MapPin, Building2, Briefcase, ArrowLeft, 
  ExternalLink, Users, Calendar, ShieldCheck 
} from 'lucide-react';

const CompanyPublicProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const BASE_URL = 'http://localhost:3000';

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        setLoading(true);
        // 1. Récupérer les infos de l'entreprise
        const res = await api.get(`/companies/public/${id}`);
        setCompany(res.data);
        
        // 2. Récupérer les offres réelles de cette entreprise 
        // On utilise le filtre companyId si ton backend le supporte, 
        // sinon on filtre les résultats de search.
        const jobsRes = await api.get(`/jobs/search`);
        const companyJobs = jobsRes.data.filter(j => j.company_id === parseInt(id));
        setJobs(companyJobs);

      } catch (err) {
        console.error("Erreur profil public:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanyData();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        <p className="text-slate-400 font-bold animate-pulse">Chargement de l'univers de l'entreprise...</p>
      </div>
    </div>
  );

  if (!company) return (
    <div className="h-screen flex flex-col items-center justify-center">
      <Building2 size={64} className="text-slate-200 mb-4" />
      <h2 className="text-2xl font-black text-slate-800">Entreprise introuvable</h2>
      <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 font-bold flex items-center gap-2">
        <ArrowLeft size={20} /> Retour
      </button>
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* BANNIÈRE DÉGRADÉE */}
      <div className="h-64 w-full bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900 relative">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        <div className="container mx-auto px-4 h-full relative">
           <button 
            onClick={() => navigate(-1)}
            className="absolute top-28 left-4 p-3 bg-white/10 backdrop-blur-md rounded-2xl text-white hover:bg-white/20 transition-all border border-white/10 flex items-center gap-2 font-bold"
           >
             <ArrowLeft size={20} /> Retour
              </button>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl -mt-24 relative z-10">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* COLONNE GAUCHE : INFOS GÉNÉRALES */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div 
              initial={{ y: 20, opacity: 0 }} 
              animate={{ y: 0, opacity: 1 }}
              className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 text-center"
            >
              <div className="w-32 h-32 bg-white rounded-[2rem] border-4 border-slate-50 shadow-inner mx-auto -mt-24 mb-6 flex items-center justify-center overflow-hidden p-4">
                 {company.logo_url ? (
                   <img src={`${BASE_URL}${company.logo_url}`} className="max-h-full max-w-full object-contain" alt="Logo"/>
                 ) : (
                   <Building2 size={48} className="text-slate-200"/>
                 )}
              </div>
              
              <h1 className="text-3xl font-black text-slate-900 mb-2">{company.company_name}</h1>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-black uppercase tracking-wider mb-6">
                <ShieldCheck size={14} /> Entreprise vérifiée
              </div>

              <div className="space-y-4 text-left">
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Siège social</p>
                    <p className="text-sm font-bold text-slate-700">{company.headquarters_address || "Non renseigné"}</p>
                  </div>
                </div>

                {company.website_url && (
                  <a href={company.website_url} target="_blank" rel="noreferrer" 
                     className="flex items-center gap-4 p-4 bg-blue-50 hover:bg-blue-100 transition-colors rounded-2xl group">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                      <Globe size={20} />
                    </div>
                    <div className="flex-1">
                      <p className="text-[10px] text-blue-400 font-bold uppercase">Site internet</p>
                      <p className="text-sm font-bold text-blue-700 flex items-center gap-2">
                        Visiter le site <ExternalLink size={14} />
                      </p>
                    </div>
                  </a>
                )}
              </div>
            </motion.div>

            {/* STATS RAPIDES */}
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl">
              <h4 className="font-bold mb-6 flex items-center gap-2 italic">
                <Users size={20} className="text-blue-400"/> En quelques chiffres
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 p-4 rounded-2xl">
                  <p className="text-2xl font-black text-blue-400">{jobs.length}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Offres actives</p>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl">
                  <p className="text-2xl font-black text-blue-400">24h</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Réponse moyenne</p>
                </div>
              </div>
            </div>
          </div>

          {/* COLONNE DROITE : DESCRIPTION & OFFRES */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* À PROPOS */}
            <motion.div 
              initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
              className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100"
            >
              <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
                <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
                À propos de nous
              </h2>
              <div className="text-slate-600 text-lg leading-relaxed whitespace-pre-line">
                {company.description || "Cette entreprise n'a pas encore rédigé sa présentation."}
              </div>
            </motion.div>

            {/* LISTE DES OFFRES */}
            <div className="space-y-6">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                <div className="w-2 h-8 bg-green-500 rounded-full"></div>
                Offres d'emploi en cours ({jobs.length})
              </h2>
              
              <div className="grid gap-4">
                {jobs.length > 0 ? jobs.map((job, index) => (
                  <motion.div
                    key={job.id}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link 
                      to={`/offres/${job.id}`} 
                      className="group block bg-white p-6 rounded-[2rem] border border-slate-100 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/5 transition-all relative overflow-hidden"
                    >
                      <div className="flex justify-between items-center relative z-10">
                        <div className="space-y-2">
                          <h4 className="text-xl font-black text-slate-800 group-hover:text-blue-600 transition-colors">
                            {job.title}
                          </h4>
                          <div className="flex flex-wrap gap-3">
                            <span className="flex items-center gap-1 text-sm font-bold text-slate-400">
                              <MapPin size={14}/> {job.location}
                            </span>
                            <span className="flex items-center gap-1 text-sm font-bold text-slate-400">
                              <Briefcase size={14}/> {job.contract_type}
                            </span>
                            <span className="flex items-center gap-1 text-sm font-bold text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                               {job.salary_max ? `${job.salary_max / 1000}k€` : 'Salaire N/C'}
                            </span>
                          </div>
                        </div>
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <ArrowLeft size={20} className="rotate-180" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                )) : (
                  <div className="bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-[2rem] p-12 text-center">
                    <p className="text-slate-400 font-bold">Aucune offre disponible pour le moment.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyPublicProfile;