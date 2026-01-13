import React, { useState, useEffect, useRef } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, User, Save, Plus, X, Loader2, CheckCircle, Camera } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CandidateCV = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null); // Référence pour le clic sur la photo
  
  // État du formulaire
  const [profile, setProfile] = useState({
    title: '',
    bio: '',
    phone: '',
    location: '', // Correspond à 'address' en BDD
    profile_picture_url: null
  });

  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [cvFile, setCvFile] = useState(null);

  // --- 1. CHARGEMENT DES DONNÉES ---
  useEffect(() => {
    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/candidates/profile');
            // On remplit le state avec les données reçues
            setProfile({
                title: data.title || '',
                bio: data.bio || '',
                phone: data.phone || '',
                location: data.address || '',
                profile_picture_url: data.profile_picture_url
            });
            // Si data.skills est null, on met un tableau vide
            setSkills(data.skills || []);
        } catch (err) {
            console.error("Erreur chargement profil", err);
            // On ne met pas de toast erreur ici pour ne pas spammer si le profil est juste vide
        }
    };
    fetchProfile();
  }, []);

  // --- 2. GESTION PHOTO ---
  const handlePhotoClick = () => {
    fileInputRef.current.click();
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    try {
        const { data } = await api.post('/candidates/upload-photo', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        setProfile(prev => ({ ...prev, profile_picture_url: data.url }));
        toast.success("Photo mise à jour !");
    } catch (err) {
        toast.error("Erreur lors de l'upload photo");
    }
  };

  // --- 3. GESTION SKILLS ---
  const addSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim() !== '') {
      e.preventDefault();
      if (!skills.includes(skillInput.trim())) {
        setSkills([...skills, skillInput.trim()]);
      }
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  // --- 4. SAUVEGARDE GLOBALE ---
  const handleSave = async () => {
    setLoading(true);
    try {
      // A. Mise à jour du texte et skills
      await api.post('/candidates/profile', { 
        ...profile, 
        skills // Envoi du tableau skills
      });

      // B. Upload du CV (seulement si un nouveau fichier est choisi)
      if (cvFile) {
        const formData = new FormData();
        formData.append('cv', cvFile);
        await api.post('/candidates/upload-cv', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success("Profil sauvegardé avec succès !");
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la sauvegarde.");
    } finally {
      setLoading(false);
    }
  };

  // ... (Fonctions drag & drop CV inchangées) ...
  const handleDrag = (e) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e) => { 
      e.preventDefault(); e.stopPropagation(); 
      if (e.dataTransfer.files[0]) setCvFile(e.dataTransfer.files[0]); 
  };

  // URL de base pour les images (ajuste selon ton port backend)
  const BASE_URL = 'http://localhost:3000'; 

  return (
    <DashboardLayout role="candidat">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex justify-between items-center mb-8">
            <div>
                <h1 className="text-3xl font-black text-slate-900">Mon Profil & CV</h1>
                <p className="text-slate-500 font-medium">Gérez vos informations personnelles.</p>
            </div>
            <button 
                onClick={handleSave}
                disabled={loading}
                className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-lg"
            >
                {loading ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Enregistrer</>}
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* --- COLONNE GAUCHE --- */}
            <div className="space-y-8">
                {/* Carte Photo */}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center">
                    <div 
                        onClick={handlePhotoClick}
                        className="w-32 h-32 bg-slate-100 rounded-full mx-auto mb-4 flex items-center justify-center relative group cursor-pointer overflow-hidden border-4 border-white shadow-lg"
                    >
                        {profile.profile_picture_url ? (
                            <img 
                                src={`${BASE_URL}${profile.profile_picture_url}`} 
                                alt="Profil" 
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <span className="text-4xl font-bold text-slate-400">{user?.nom?.[0]}</span>
                        )}
                        
                        {/* Overlay au survol */}
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera size={24} />
                        </div>
                    </div>
                    {/* Input caché pour la photo */}
                    <input type="file" ref={fileInputRef} onChange={handlePhotoChange} className="hidden" accept="image/*" />

                    <h2 className="text-xl font-bold text-slate-900">{user?.nom}</h2>
                    <p className="text-slate-500 text-sm mb-4">{profile.title || "Titre du poste"}</p>
                </motion.div>

                {/* Upload CV (Garder ton code existant ici pour le Drag & Drop) */}
                 <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><FileText size={20} /> Votre CV</h3>
                    <div 
                        onDragOver={handleDrag} onDrop={handleDrop}
                        className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:bg-slate-50 cursor-pointer"
                    >
                        <input type="file" onChange={(e) => setCvFile(e.target.files[0])} className="hidden" id="cv-upload"/>
                        <label htmlFor="cv-upload" className="cursor-pointer">
                            <UploadCloud className="mx-auto text-blue-500 mb-2" size={32}/>
                            <p className="text-sm font-bold text-slate-700">Glissez ou cliquez</p>
                        </label>
                    </div>
                    {cvFile && <p className="mt-2 text-sm text-green-600 font-bold">{cvFile.name}</p>}
                 </div>
            </div>

            {/* --- COLONNE DROITE : FORMULAIRE --- */}
            <div className="lg:col-span-2 space-y-8">
                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-lg text-slate-900 mb-6 border-b border-slate-100 pb-4">Infos Pro</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Titre actuel</label>
                            <input 
                                type="text" 
                                value={profile.title}
                                onChange={(e) => setProfile({...profile, title: e.target.value})}
                                placeholder="Ex: Développeur React" 
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Ville</label>
                            <input 
                                type="text" 
                                value={profile.location}
                                onChange={(e) => setProfile({...profile, location: e.target.value})}
                                placeholder="Paris, France" 
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-bold outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="col-span-1 md:col-span-2 space-y-2">
                            <label className="text-sm font-bold text-slate-700">Bio / Résumé</label>
                            <textarea 
                                value={profile.bio}
                                onChange={(e) => setProfile({...profile, bio: e.target.value})}
                                rows="4" 
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 font-medium outline-none focus:border-blue-500"
                            ></textarea>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-lg text-slate-900 mb-2">Compétences</h3>
                    <div className="relative mb-4">
                        <Plus className="absolute left-4 top-3.5 text-slate-400" size={20} />
                        <input 
                            type="text" 
                            value={skillInput}
                            onChange={(e) => setSkillInput(e.target.value)}
                            onKeyDown={addSkill}
                            placeholder="Ajouter (Entrée)" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 font-bold outline-none focus:border-blue-500"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {skills.map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold flex items-center gap-2">
                                {skill}
                                <button onClick={() => removeSkill(skill)} className="hover:text-red-500"><X size={14}/></button>
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CandidateCV;