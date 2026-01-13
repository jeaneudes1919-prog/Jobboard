import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MapPin, Building2, Calendar, Trash2, Briefcase, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

const CandidateFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const BASE_URL = 'http://localhost:3000';

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const { data } = await api.get('/candidates/favorites');
      setFavorites(data);
    } catch (error) {
      console.error("Erreur favoris", error);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (jobId) => {
    try {
      // MISE À JOUR : On envoie le jobId car en BDD c'est notre clé de suppression
      await api.delete(`/candidates/favorites/${jobId}`);
      
      // MISE À JOUR : On filtre par job_id pour l'animation de sortie
      setFavorites(favorites.filter(f => f.job_id !== jobId));
      toast.success("Retiré des favoris");
    } catch (error) {
      toast.error("Erreur lors de la suppression");
    }
  };

  return (
    <DashboardLayout role="candidat">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Offres favorites</h1>
        <p className="text-slate-500 font-medium">Retrouvez les opportunités qui vous ont tapé dans l'œil.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map(i => (
            <div key={i} className="h-48 bg-white rounded-3xl border border-slate-100 animate-pulse" />
          ))}
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode='popLayout'>
            {favorites.map((job) => (
              <motion.div
                key={job.job_id} // MISE À JOUR : Utilisation du job_id
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative"
              >
                <button 
                  onClick={() => removeFavorite(job.job_id)} // MISE À JOUR : job_id passé en argument
                  className="absolute top-6 right-6 p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors z-10"
                  title="Supprimer des favoris"
                >
                  <Trash2 size={18} />
                </button>

                <div className="flex items-start gap-4 mb-6">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-100">
                    {job.logo_url ? (
                      <img src={`${BASE_URL}${job.logo_url}`} alt="" className="w-full h-full object-contain p-2" />
                    ) : (
                      <Building2 className="text-slate-300" size={24} />
                    )}
                  </div>
                  <div className="pr-10">
                    <h3 className="font-bold text-lg text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-blue-600 font-bold text-sm">{job.company_name}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                    <MapPin size={16} className="text-slate-400" /> {job.location}
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                    <Briefcase size={16} className="text-slate-400" /> {job.contract_type}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className="text-slate-900 font-black">
                    {job.salary_max ? `${job.salary_max / 1000}k€` : 'N/C'} <span className="text-slate-400 font-medium text-xs">/ an</span>
                  </span>
                  <Link 
                    to={`/offres/${job.job_id}`}
                    className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:gap-2 transition-all"
                  >
                    Voir l'offre <ArrowRight size={16} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-pink-200 shadow-sm">
            <Heart size={32} fill="currentColor" />
          </div>
          <h3 className="text-slate-900 font-bold text-xl mb-2">Pas encore de coups de cœur ?</h3>
          <p className="text-slate-500 max-w-xs mx-auto mb-8">Parcourez les offres et cliquez sur le cœur pour les retrouver ici plus tard.</p>
          <Link to="/offres" className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-lg">
            Découvrir les offres
          </Link>
        </div>
      )}
    </DashboardLayout>
  );
};

export default CandidateFavorites;