import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Calendar, Users, Globe, ArrowLeft, Send, MapPin, 
  Briefcase, DollarSign, Building2, CheckCircle2, Clock, Share2, AlertCircle, Heart 
} from 'lucide-react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // --- NOUVEAUX ÉTATS POUR LES FAVORIS ---
  const [isFavorite, setIsFavorite] = useState(false);
  const [isFavLoading, setIsFavLoading] = useState(false);
  
  const BASE_URL = 'http://localhost:3000';
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data);

        // --- VÉRIFICATION SI DÉJÀ EN FAVORIS ---
        if (token) {
          const favRes = await api.get('/candidates/favorites');
          const alreadyFav = favRes.data.some(fav => 
            (fav.id === parseInt(id)) || (fav.job_id === parseInt(id))
          );
          setIsFavorite(alreadyFav);
        }
      } catch (err) {
        console.error("Erreur chargement offre:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [id, token]);

  // --- FONCTION TOGGLE FAVORIS ---
  const toggleFavorite = async () => {
    if (!token) {
      toast.error("Connectez-vous pour ajouter des favoris");
      return navigate('/login');
    }

    setIsFavLoading(true);
    try {
      await api.post('/candidates/favorites', { jobId: id });
      setIsFavorite(!isFavorite);
      toast.success(isFavorite ? "Retiré des favoris" : "Ajouté aux favoris !");
    } catch (err) {
      toast.error("Action impossible");
    } finally {
      setIsFavLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );

  if (!job) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 text-center max-w-md">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Offre introuvable</h2>
        <p className="text-slate-500 mb-6 font-medium">Cette offre a peut-être expiré ou a été supprimée par l'entreprise.</p>
        <Link to="/offres" className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-all">
          <ArrowLeft size={18} /> Retour aux offres
        </Link>
      </div>
    </div>
  );

  return (
    <div className="pt-28 pb-20 bg-slate-50/50 min-h-screen">
      <div className="container mx-auto px-4 max-w-6xl">
        
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Link to="/offres" className="inline-flex items-center gap-2 text-slate-500 font-bold mb-8 hover:text-blue-600 transition-colors group">
            <div className="p-2 rounded-xl group-hover:bg-blue-50 transition-colors">
              <ArrowLeft size={20} />
            </div>
            Retour aux offres
          </Link>
        </motion.div>

        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-slate-100 shadow-xl shadow-slate-200/40 mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>
          
          <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
            <div className="flex gap-6 items-center">
              <div className="w-20 h-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center shadow-sm overflow-hidden p-2">
                {job.logo_url ? (
                  <img src={`${BASE_URL}${job.logo_url}`} alt={job.company_name} className="w-full h-full object-contain" />
                ) : (
                  <Building2 size={32} className="text-slate-300" />
                )}
              </div>
              <div>
                <motion.h1 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="text-3xl md:text-4xl font-black text-slate-900 mb-2 leading-tight"
                >
                  {job.title}
                </motion.h1>
                <div className="flex flex-wrap gap-4 items-center">
                  <span className="text-blue-600 font-bold text-lg">{job.company_name}</span>
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full"></span>
                  <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
                    <MapPin size={18} /> {job.location}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto items-center">
              {/* --- BOUTON COEUR (FAVORIS) AJOUTÉ --- */}
              <button 
                onClick={toggleFavorite}
                disabled={isFavLoading}
                className={`p-4 rounded-2xl transition-all border ${
                  isFavorite 
                  ? 'bg-red-50 border-red-100 text-red-500 shadow-sm' 
                  : 'bg-slate-50 border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50'
                }`}
              >
                <Heart 
                  size={24} 
                  fill={isFavorite ? "currentColor" : "none"} 
                  className={isFavLoading ? "animate-pulse" : ""} 
                />
              </button>

              <button className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-all">
                <Share2 size={24} />
              </button>
              
              <Link 
                to={token ? `/postuler/${job.id}` : "/login"}
                className="flex-1 lg:flex-none bg-slate-900 text-white px-10 py-5 rounded-[1.2rem] font-bold text-lg flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20 active:scale-95"
              >
                Postuler maintenant <Send size={20} />
              </Link>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-50 flex flex-wrap gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center"><Briefcase size={20}/></div>
              <div><p className="text-xs text-slate-400 font-bold uppercase">Contrat</p><p className="font-bold text-slate-700">{job.contract_type}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center"><DollarSign size={20}/></div>
              <div><p className="text-xs text-slate-400 font-bold uppercase">Salaire</p><p className="font-bold text-slate-700">{job.salary_max ? `${job.salary_max / 1000}k€` : 'N/C'}</p></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center"><Clock size={20}/></div>
              <div><p className="text-xs text-slate-400 font-bold uppercase">Publié</p><p className="font-bold text-slate-700">Récemment</p></div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-sm">
              <h3 className="text-2xl font-black text-slate-900 mb-6">À propos du poste</h3>
              <div className="text-slate-600 text-lg leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </section>

            {job.tags && (
              <div className="flex flex-wrap gap-3">
                {job.tags.split(',').map(tag => (
                  <span key={tag} className="px-5 py-2.5 bg-white border border-slate-100 rounded-full text-sm font-bold text-slate-600 shadow-sm">
                    # {tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
          
          <aside className="space-y-8">
            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
              <div className="relative z-10">
                <h4 className="text-xl font-bold mb-6">Pourquoi nous rejoindre ?</h4>
                <ul className="space-y-4">
                  {[
                    "Équipe passionnée & Agile",
                    "Matériel de pointe fourni",
                    "Full-Remote possible",
                    "Perspectives d'évolution"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-slate-400 font-medium">
                      <CheckCircle2 className="text-blue-500" size={20} /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h4 className="font-bold text-slate-900 mb-4">L'entreprise</h4>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                {job.company_description || "Une entreprise innovante à la recherche de nouveaux talents pour renforcer ses équipes."}
              </p>
              
              {/* --- LIEN VERS PROFIL ENTREPRISE CORRIGÉ --- */}
              <Link 
                to={`/entreprise/public/${job.company_id}`}
                className="block w-full py-4 bg-slate-50 text-slate-900 text-center font-bold rounded-2xl hover:bg-slate-900 hover:text-white transition-all border border-slate-100"
              >
                Voir le profil entreprise
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;