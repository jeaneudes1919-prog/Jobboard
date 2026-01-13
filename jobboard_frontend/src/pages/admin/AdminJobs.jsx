import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Briefcase, Check, X, Clock, Building2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/admin/jobs');
      setJobs(data);
    } catch (err) {
      toast.error("Impossible de charger les offres");
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (jobId, approve) => {
    try {
      // 1. Envoyer la requête au serveur
      await api.patch(`/admin/jobs/${jobId}/moderate`, { approve });
      
      // 2. Calculer le nouveau statut
      const newStatus = approve ? 'active' : 'rejected';

      // 3. MISE À JOUR IMMÉDIATE DE L'INTERFACE
      setJobs(prevJobs => prevJobs.map(j => 
        j.id === jobId ? { ...j, status: newStatus } : j
      ));
      
      toast.success(approve ? "Offre validée et mise en ligne !" : "Offre rejetée");
    } catch (err) {
      console.error(err);
      toast.error("Erreur serveur lors de la modération");
    }
  };

  if (loading) return <div className="p-10 text-center font-bold text-slate-400">Chargement des offres...</div>;

  return (
    <div className="max-w-7xl mx-auto">
      
      <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2">Modération des Offres</h1>
          <p className="text-slate-500">Validez les annonces pour qu'elles soient visibles.</p>
      </div>

      <div className="grid gap-4">
        {jobs.map(job => (
          <div key={job.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-xl font-bold text-slate-900">{job.title}</h3>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  job.status === 'active' ? 'bg-green-100 text-green-600' :
                  job.status === 'rejected' ? 'bg-red-100 text-red-600' :
                  'bg-orange-100 text-orange-600'
                }`}>
                  {job.status}
                </span>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-slate-500 font-medium">
                <span className="flex items-center gap-1"><Building2 size={16}/> {job.company_name}</span>
                <span className="flex items-center gap-1"><Clock size={16}/> {new Date(job.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Si l'offre n'est pas déjà rejetée, on peut la rejeter */}
              {job.status !== 'rejected' && (
                <button 
                  onClick={() => handleModerate(job.id, false)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 rounded-xl font-bold hover:bg-red-50 hover:text-red-500 transition-colors text-sm"
                >
                  <X size={18} /> Rejeter
                </button>
              )}
              
              {/* Si l'offre n'est pas déjà active, on peut la valider */}
              {job.status !== 'active' && (
                <button 
                  onClick={() => handleModerate(job.id, true)}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-green-600 transition-colors text-sm shadow-lg shadow-slate-200"
                >
                  <Check size={18} /> Valider
                </button>
              )}
            </div>

          </div>
        ))}

        {jobs.length === 0 && (
          <div className="text-center py-20 text-slate-400 font-bold border-2 border-dashed border-slate-200 rounded-3xl">
            <Briefcase size={40} className="mx-auto mb-4 opacity-50"/>
            Aucune offre à modérer pour le moment.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminJobs;