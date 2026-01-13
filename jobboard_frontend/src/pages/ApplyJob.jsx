import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { FileText, Send, UploadCloud, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ApplyJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  
  const [step, setStep] = useState('loading'); // loading, form, success
  const [hasCv, setHasCv] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  
  // Données du formulaire
  const [coverLetter, setCoverLetter] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Au chargement : Vérifier si le candidat a déjà un CV et récupérer le titre du job
  useEffect(() => {
    const initData = async () => {
      try {
        // Récupérer infos du job
        const jobRes = await api.get(`/jobs/${jobId}`);
        setJobTitle(jobRes.data.title);

        // Récupérer profil candidat pour voir s'il a un CV
        const profileRes = await api.get('/candidates/profile');
        if (profileRes.data.cv_url) {
          setHasCv(true);
        }
        setStep('form');
      } catch (err) {
        toast.error("Erreur de chargement. Connectez-vous d'abord.");
        navigate('/login');
      }
    };
    initData();
  }, [jobId, navigate]);

  // 2. Gestion de l'envoi
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // SCÉNARIO A : Pas de CV en base -> On doit l'uploader d'abord
      if (!hasCv) {
        if (!cvFile) {
          toast.error("Veuillez ajouter votre CV pour continuer.");
          setIsSubmitting(false);
          return;
        }

        const formData = new FormData();
        formData.append('cv', cvFile);

        // Appel API : Upload du CV
        await api.post('/candidates/upload-cv', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success("CV envoyé avec succès !");
      }

      // SCÉNARIO B (et suite du A) : On envoie la candidature
      await api.post(`/jobs/${jobId}/apply`, {
        cover_letter: coverLetter
      });

      setStep('success');
      toast.success("Candidature envoyée !");

    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Erreur lors de l'envoi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'loading') return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;

  if (step === 'success') return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white p-10 rounded-[2.5rem] shadow-xl text-center max-w-md">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Candidature envoyée !</h2>
        <p className="text-slate-500 mb-8">Le recruteur a bien reçu votre dossier pour le poste de <strong>{jobTitle}</strong>.</p>
        <button onClick={() => navigate('/dashboard-candidat')} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-blue-600 transition-all">
          Retour au Dashboard
        </button>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
        
        {/* Header */}
        <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
          <button onClick={() => navigate(-1)} className="absolute top-8 left-8 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="text-center mt-4">
            <h1 className="text-2xl font-bold text-slate-400 mb-1">Postuler à</h1>
            <h2 className="text-3xl md:text-4xl font-black">{jobTitle}</h2>
          </div>
          {/* Déco */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-blue-600 rounded-full blur-3xl opacity-50"></div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-8">
          
          {/* SECTION 1 : LE CV */}
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <FileText size={18} className="text-blue-600"/> 1. Votre CV
            </label>
            
            {hasCv ? (
              <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center shrink-0">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <p className="font-bold text-green-800">CV déjà enregistré</p>
                  <p className="text-xs text-green-600">Nous utiliserons votre CV actuel.</p>
                </div>
              </div>
            ) : (
              <div className="relative group">
                <input 
                  type="file" 
                  accept=".pdf"
                  onChange={(e) => setCvFile(e.target.files[0])}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${cvFile ? 'border-green-500 bg-green-50' : 'border-slate-300 hover:border-blue-500 hover:bg-blue-50'}`}>
                  {cvFile ? (
                    <div>
                      <CheckCircle className="mx-auto text-green-500 mb-2" size={32} />
                      <p className="font-bold text-slate-900">{cvFile.name}</p>
                      <p className="text-xs text-slate-500">Prêt à être envoyé</p>
                    </div>
                  ) : (
                    <div>
                      <UploadCloud className="mx-auto text-slate-400 mb-2" size={32} />
                      <p className="font-bold text-slate-700">Cliquez pour ajouter votre CV</p>
                      <p className="text-xs text-slate-400">Format PDF uniquement (Max 5MB)</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2 : LETTRE DE MOTIVATION */}
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Send size={18} className="text-blue-600"/> 2. Lettre de motivation
            </label>
            <textarea 
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Présentez-vous rapidement, expliquez pourquoi ce poste vous intéresse..."
              className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-medium leading-relaxed"
              required
            ></textarea>
          </div>

          {/* BOUTON D'ENVOI */}
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Envoi en cours...' : 'Envoyer ma candidature'}
            {!isSubmitting && <Send size={20} />}
          </button>

        </form>
      </motion.div>
    </div>
  );
};

export default ApplyJob;