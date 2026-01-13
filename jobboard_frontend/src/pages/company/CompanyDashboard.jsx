import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { motion } from 'framer-motion';
import { 
  Users, Briefcase, Clock, Plus, ArrowUpRight, 
  TrendingUp, FileText, CheckCircle 
} from 'lucide-react';
import { Link } from 'react-router-dom';

const CompanyDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    stats: { active_jobs: 0, total_applications: 0, new_applications: 0 },
    recentApplications: []
  });

  // Récupération des données dynamiques
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/companies/dashboard');
        setData(data);
      } catch (err) {
        console.error("Erreur chargement dashboard", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Formattage de la date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  if (loading) return (
    <DashboardLayout role="entreprise">
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout role="entreprise">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        
        {/* En-tête */}
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Tableau de bord</h1>
            <p className="text-slate-500 font-medium mt-1">Vue d'ensemble de vos recrutements.</p>
          </div>
          <Link to="/entreprise/publier" className="hidden md:flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-all shadow-lg shadow-slate-200">
            <Plus size={20} /> Nouvelle Offre
          </Link>
        </div>

        {/* --- STATS GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          
          {/* Carte 1 : Offres Actives */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-all">
            <div className="relative z-10">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Briefcase size={24} />
              </div>
              <h3 className="text-4xl font-black text-slate-900 mb-1">{data.stats.active_jobs}</h3>
              <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Offres en ligne</p>
            </div>
            {/* Décoration background */}
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
          </div>

          {/* Carte 2 : Total Candidatures */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden group hover:border-purple-200 transition-all">
             <div className="relative z-10">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users size={24} />
              </div>
              <h3 className="text-4xl font-black text-slate-900 mb-1">{data.stats.total_applications}</h3>
              <p className="text-slate-500 font-bold text-sm uppercase tracking-wider">Candidats total</p>
            </div>
          </div>

          {/* Carte 3 : À Traiter (Highlight) */}
          <div className="bg-blue-600 p-6 rounded-[2rem] shadow-xl shadow-blue-200 text-white relative overflow-hidden">
             <div className="relative z-10">
              <div className="w-12 h-12 bg-white/20 text-white rounded-2xl flex items-center justify-center mb-4 backdrop-blur-sm">
                <Clock size={24} />
              </div>
              <h3 className="text-4xl font-black mb-1">{data.stats.new_applications}</h3>
              <p className="text-blue-100 font-bold text-sm uppercase tracking-wider">En attente de réponse</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-4 translate-y-4">
               <TrendingUp size={120} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* --- COLONNE GAUCHE : Activité Récente --- */}
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-slate-900">Dernières candidatures</h2>
              <Link to="/entreprise/offres" className="text-blue-600 font-bold text-sm hover:underline">Gérer tout</Link>
            </div>

            <div className="space-y-4">
              {data.recentApplications.length > 0 ? (
                data.recentApplications.map((app) => (
                  <div key={app.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-blue-50/50 border border-transparent hover:border-blue-100 transition-all group">
                    <div className="flex items-center gap-4 mb-3 sm:mb-0">
                      {/* Avatar ou Initiale */}
                      <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-bold text-lg text-slate-700 overflow-hidden shrink-0">
                        {app.profile_picture_url ? (
                          <img src={`http://localhost:3000${app.profile_picture_url}`} alt="Avatar" className="w-full h-full object-cover"/>
                        ) : (
                          <span>{app.firstname[0]}{app.lastname[0]}</span>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {app.firstname} {app.lastname}
                        </h4>
                        <p className="text-sm text-slate-500 font-medium">
                          <span className="text-slate-400">Pour :</span> {app.job_title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pl-16 sm:pl-0">
                      <span className="text-xs font-bold text-slate-400">{formatDate(app.applied_at)}</span>
                      <Link 
                        to={`/entreprise/jobs/${app.job_title}/applications`} // Idéalement rediriger vers la liste des candidats de ce job
                        className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <FileText size={32} />
                  </div>
                  <p className="text-slate-500 font-medium">Aucune candidature reçue pour le moment.</p>
                </div>
              )}
            </div>
          </div>

          {/* --- COLONNE DROITE : Actions --- */}
          <div className="space-y-6">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
               <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-3">Besoin d'un talent ?</h3>
                  <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    Publiez une nouvelle offre en moins de 2 minutes et accédez à notre base de CVs.
                  </p>
                  <Link to="/entreprise/publier" className="block w-full py-4 bg-blue-600 text-white text-center rounded-2xl font-bold hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/50">
                    Poster une offre
                  </Link>
               </div>
               {/* Cercle déco */}
               <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4">Conseil Recruteur</h3>
                <div className="flex gap-4 items-start">
                    <div className="mt-1 min-w-[20px] text-green-500">
                        <CheckCircle size={20} />
                    </div>
                    <p className="text-sm text-slate-500 leading-relaxed">
                        Les offres avec un salaire affiché reçoivent <strong>40% de candidatures en plus</strong>. Pensez à l'ajouter !
                    </p>
                </div>
            </div>
          </div>

        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default CompanyDashboard;