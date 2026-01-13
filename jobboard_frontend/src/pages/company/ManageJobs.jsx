import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Briefcase, Search, Users, Eye, CheckCircle2, XCircle, Plus, Calendar 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Chargement des offres
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/companies/jobs');
      setJobs(data);
    } catch (err) {
      console.error(err);
      toast.error("Impossible de charger les offres.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Changer le statut (Active <-> Closed)
  const toggleStatus = async (jobId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'closed' : 'active';
    try {
      await api.patch(`/companies/jobs/${jobId}/status`, { status: newStatus });
      
      // Mise à jour optimiste (sans recharger la page)
      setJobs(jobs.map(job => 
        job.id === jobId ? { ...job, status: newStatus } : job
      ));
      
      toast.success(newStatus === 'active' ? "Offre réactivée !" : "Offre clôturée.");
    } catch (err) {
      toast.error("Erreur lors de la mise à jour.");
    }
  };

  // Filtrage
  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout role="entreprise">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Gérer mes offres</h1>
          <p className="text-slate-500 font-medium">Suivez vos recrutements et gérez les statuts.</p>
        </div>
        <Link to="/entreprise/publier" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center gap-2">
          <Plus size={20} /> Créer une offre
        </Link>
      </div>

      {/* Barre de recherche */}
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 flex items-center mb-8 max-w-lg">
        <div className="p-3 text-slate-400">
            <Search size={20} />
        </div>
        <input 
            type="text" 
            placeholder="Rechercher une offre par titre..." 
            className="flex-1 bg-transparent outline-none font-medium text-slate-700 placeholder:text-slate-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>
      ) : (
        <div className="grid gap-6">
          <AnimatePresence>
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <motion.div 
                  key={job.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className={`bg-white rounded-[2rem] p-6 border transition-all hover:shadow-md ${job.status === 'active' ? 'border-slate-100' : 'border-slate-100 bg-slate-50/50'}`}
                >
                  <div className="flex flex-col lg:flex-row justify-between gap-6 items-start lg:items-center">
                    
                    {/* Infos Job */}
                    <div className="flex items-start gap-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 font-bold text-xl ${job.status === 'active' ? 'bg-blue-50 text-blue-600' : 'bg-slate-200 text-slate-400'}`}>
                        {job.title[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h3 className={`text-xl font-bold ${job.status === 'active' ? 'text-slate-900' : 'text-slate-500 line-through'}`}>
                                {job.title}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${
                                job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-500'
                            }`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${job.status === 'active' ? 'bg-green-600 animate-pulse' : 'bg-slate-400'}`}></div>
                                {job.status === 'active' ? 'En ligne' : 'Clôturée'}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-500">
                            <span className="flex items-center gap-1.5"><Briefcase size={16}/> {job.contract_type}</span>
                            <span className="flex items-center gap-1.5"><Calendar size={16}/> {new Date(job.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats & Actions */}
                    <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto border-t lg:border-t-0 border-slate-100 pt-4 lg:pt-0">
                        
                        {/* Compteur Candidats */}
                        <div className="flex items-center gap-3 px-6 py-3 bg-slate-50 rounded-xl w-full sm:w-auto justify-center">
                            <Users size={20} className="text-purple-500" />
                            <div className="text-center sm:text-left">
                                <span className="block font-black text-slate-900 text-lg leading-none">{job.applicants_count || 0}</span>
                                <span className="text-xs font-bold text-slate-400 uppercase">Candidats</span>
                            </div>
                        </div>

                        {/* Boutons Actions */}
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            {/* Voir Candidatures */}
                            <Link 
                                to={`/entreprise/jobs/${job.id}/applications`}
                                className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold transition-all ${
                                    Number(job.applicants_count) > 0 
                                    ? 'bg-slate-900 text-white hover:bg-blue-600 shadow-lg shadow-blue-200/50' 
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                }`}
                                onClick={(e) => Number(job.applicants_count) === 0 && e.preventDefault()}
                            >
                                <Eye size={18} /> <span className="hidden sm:inline">Candidats</span>
                            </Link>

                            {/* Toggle Status */}
                            <button 
                                onClick={() => toggleStatus(job.id, job.status)}
                                className={`p-3 rounded-xl transition-colors border ${
                                    job.status === 'active' 
                                    ? 'border-red-100 text-red-500 hover:bg-red-50' 
                                    : 'border-green-100 text-green-600 hover:bg-green-50'
                                }`}
                                title={job.status === 'active' ? "Clôturer l'offre" : "Réactiver l'offre"}
                            >
                                {job.status === 'active' ? <XCircle size={20} /> : <CheckCircle2 size={20} />}
                            </button>
                        </div>
                    </div>

                  </div>
                </motion.div>
              ))
            ) : (
                <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Briefcase size={32} />
                    </div>
                    <h3 className="text-slate-900 font-bold text-lg">Aucune offre trouvée</h3>
                    <p className="text-slate-500 mb-6">Vous n'avez pas encore publié d'offre.</p>
                    <Link to="/entreprise/publier" className="text-blue-600 font-bold hover:underline">Publier maintenant</Link>
                </div>
            )}
          </AnimatePresence>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ManageJobs;