import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Check, X, Mail, ArrowLeft, Calendar, 
  Clock, Download, MessageSquare, AlertCircle 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const ReviewApplications = () => {
  const { jobId } = useParams(); // On récupère l'ID du job depuis l'URL
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Charger les candidatures
  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const fetchApplications = async () => {
    try {
      const { data } = await api.get(`/companies/jobs/${jobId}/applications`);
      setApplications(data);
    } catch (err) {
      console.error(err);
      toast.error("Impossible de charger les candidats.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Changer le statut (Entretien / Refus)
  const handleStatus = async (appId, newStatus, candidateName) => {
    try {
      await api.patch(`/companies/applications/${appId}/status`, { status: newStatus });
      
      // Mise à jour locale
      setApplications(apps => apps.map(app => 
        app.application_id === appId ? { ...app, status: newStatus } : app
      ));

      if (newStatus === 'interview') toast.success(`Entretien proposé à ${candidateName} !`);
      if (newStatus === 'rejected') toast.error(`Candidature de ${candidateName} refusée.`);
      
    } catch (err) {
      toast.error("Erreur lors de la mise à jour.");
    }
  };

  // Helper pour la couleur du statut
  const getStatusColor = (status) => {
    switch(status) {
      case 'interview': return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-50 text-red-500 border-red-100';
      default: return 'bg-blue-50 text-blue-600 border-blue-100';
    }
  };

  // Helper pour le label du statut
  const getStatusLabel = (status) => {
    switch(status) {
      case 'interview': return 'En Entretien';
      case 'rejected': return 'Refusé';
      default: return 'À traiter';
    }
  };

  return (
    <DashboardLayout role="entreprise">
      <div className="mb-8">
        <Link to="/entreprise/offres" className="inline-flex items-center gap-2 text-slate-500 font-bold hover:text-blue-600 mb-4 transition-colors">
          <ArrowLeft size={20} /> Retour aux offres
        </Link>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Gestion des Candidatures</h1>
        <p className="text-slate-500 font-medium">Analysez les profils et sélectionnez vos futurs talents.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
      ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {applications.length > 0 ? (
              applications.map((app) => (
                <motion.div 
                  key={app.application_id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={`bg-white p-6 md:p-8 rounded-[2.5rem] shadow-sm border transition-all ${app.status === 'rejected' ? 'opacity-60 border-slate-100' : 'border-slate-100 hover:shadow-md'}`}
                >
                  <div className="grid lg:grid-cols-4 gap-8 items-start">
                    
                    {/* 1. Infos Candidat */}
                    <div className="lg:col-span-1 flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                        {app.profile_picture_url ? (
                          <img src={`http://localhost:3000${app.profile_picture_url}`} alt="Avatar" className="w-full h-full object-cover"/>
                        ) : (
                          <span className="font-black text-xl text-slate-400">{app.firstname[0]}{app.lastname[0]}</span>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-lg">{app.firstname} {app.lastname}</h4>
                        <p className="text-slate-500 text-sm font-medium">{app.title || 'Candidat'}</p>
                        <span className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                           <Clock size={12}/> {new Date(app.applied_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* 2. Documents & Contact */}
                    <div className="flex flex-col gap-3">
                        {app.cv_url ? (
                           <a 
                             href={`http://localhost:3000/api/companies/download-cv/${app.cv_url.split('/').pop()}`} 
                             target="_blank" rel="noopener noreferrer"
                             className="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-blue-600 transition-colors p-2 bg-slate-50 rounded-xl w-fit"
                           >
                              <FileText size={18} className="text-blue-500" /> 
                              Voir le CV
                              <Download size={14} className="opacity-50" />
                           </a>
                        ) : (
                           <span className="text-sm text-slate-400 italic flex items-center gap-2"><AlertCircle size={16}/> Pas de CV joint</span>
                        )}
                        <a href={`mailto:${app.email}`} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 ml-2">
                            <Mail size={16} /> {app.email}
                        </a>
                    </div>

                    {/* 3. Lettre de motivation (Aperçu) */}
                    <div className="lg:col-span-1">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Message</p>
                        <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-xl italic line-clamp-3">
                            "{app.cover_letter || "Aucune lettre de motivation fournie..."}"
                        </p>
                    </div>

                    {/* 4. Actions & Statut */}
                    <div className="flex flex-col gap-3 items-end">
                        {/* Badge Statut Actuel */}
                        <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border ${getStatusColor(app.status)}`}>
                            {getStatusLabel(app.status)}
                        </div>

                        {/* Boutons d'action (sauf si déjà traité) */}
                        {app.status === 'sent' && (
                            <div className="flex gap-2 w-full mt-2">
                                <button 
                                    onClick={() => handleStatus(app.application_id, 'rejected', app.firstname)}
                                    className="flex-1 p-3 bg-white border border-red-100 text-red-500 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-50 transition-all text-sm"
                                    title="Refuser"
                                >
                                    <X size={18} /> Refuser
                                </button>
                                <button 
                                    onClick={() => handleStatus(app.application_id, 'interview', app.firstname)}
                                    className="flex-[2] p-3 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-600 transition-all shadow-lg text-sm"
                                    title="Accepter pour entretien"
                                >
                                    <Check size={18} /> Entretien
                                </button>
                            </div>
                        )}
                        
                        {/* Si déjà en entretien, bouton pour embaucher ? (Optionnel) */}
                        {app.status === 'interview' && (
                             <button className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-blue-600 mt-2">
                                <MessageSquare size={14} /> Envoyer un message
                             </button>
                        )}
                    </div>

                  </div>
                </motion.div>
              ))
            ) : (
                <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Users size={32} />
                    </div>
                    <h3 className="text-slate-900 font-bold text-lg">Aucun candidat pour le moment</h3>
                    <p className="text-slate-500 mb-6">Attendez que des talents postulent à cette offre.</p>
                </div>
            )}
          </AnimatePresence>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ReviewApplications;