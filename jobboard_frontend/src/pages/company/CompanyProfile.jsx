import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { motion } from 'framer-motion';
import { 
  Building2, Globe, MapPin, FileText, Save, 
  Camera, Hash, Loader2 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const CompanyProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Données du formulaire
  const [formData, setFormData] = useState({
    company_name: '',
    website_url: '',
    siret: '',
    headquarters_address: '',
    description: '',
    logo_url: ''
  });

  // Gestion du Logo (Fichier + Prévisualisation)
  const [logoFile, setLogoFile] = useState(null);
  const [preview, setPreview] = useState(null);

  // 1. Chargement des données existantes
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/companies/profile');
        setFormData(data);
        // Si un logo existe déjà, on prépare l'URL complète
        if (data.logo_url) {
          setPreview(`http://localhost:3000${data.logo_url}`);
        }
      } catch (err) {
        console.error(err);
        toast.error("Erreur de chargement du profil");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Gestion de la sélection du fichier image
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setPreview(URL.createObjectURL(file)); // Prévisualisation immédiate
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      // 1. Mise à jour des informations textuelles
      await api.post('/companies/profile', {
        company_name: formData.company_name,
        website_url: formData.website_url,
        siret: formData.siret,
        headquarters_address: formData.headquarters_address,
        description: formData.description
      });

      // 2. Upload du logo (si un nouveau fichier a été choisi)
      if (logoFile) {
        const logoData = new FormData();
        logoData.append('logo', logoFile);
        await api.post('/companies/upload-logo', logoData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success("Profil mis à jour avec succès !");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la sauvegarde.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <DashboardLayout role="entreprise">
      <div className="flex justify-center items-center h-96">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout role="entreprise">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto">
        
        <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Profil Entreprise</h1>
          <p className="text-slate-500 font-medium mt-2">Ces informations seront visibles par les candidats sur vos offres.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 md:p-10">
          
          {/* SECTION LOGO */}
          <div className="flex flex-col items-center mb-10">
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden shadow-sm">
                {preview ? (
                  <img src={preview} alt="Logo Preview" className="w-full h-full object-contain p-2" />
                ) : (
                  <Building2 size={40} className="text-slate-300" />
                )}
              </div>
              
              {/* Bouton d'upload masqué sur l'image */}
              <label htmlFor="logo-upload" className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl cursor-pointer text-white font-bold gap-2">
                <Camera size={20} /> Modifier
              </label>
              <input 
                id="logo-upload" 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleLogoChange}
              />
            </div>
            <p className="text-xs text-slate-400 mt-3 font-medium">Format JPG ou PNG recommandé</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Nom de l'entreprise */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nom de l'entreprise</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-4 text-slate-400" size={20} />
                <input 
                  type="text" 
                  name="company_name"
                  value={formData.company_name || ''}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold text-slate-800"
                  placeholder="Ex: Tech Solutions"
                />
              </div>
            </div>

            {/* Site Web */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Site Internet</label>
              <div className="relative">
                <Globe className="absolute left-4 top-4 text-slate-400" size={20} />
                <input 
                  type="url" 
                  name="website_url"
                  value={formData.website_url || ''}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  placeholder="https://..."
                />
              </div>
            </div>

            {/* SIRET */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Numéro SIRET</label>
              <div className="relative">
                <Hash className="absolute left-4 top-4 text-slate-400" size={20} />
                <input 
                  type="text" 
                  name="siret"
                  value={formData.siret || ''}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  placeholder="14 chiffres"
                />
              </div>
            </div>

            {/* Adresse */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Siège Social</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 text-slate-400" size={20} />
                <input 
                  type="text" 
                  name="headquarters_address"
                  value={formData.headquarters_address || ''}
                  onChange={handleChange}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  placeholder="Ville, Pays"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-8">
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Description de l'entreprise</label>
            <div className="relative">
              <FileText className="absolute left-4 top-4 text-slate-400" size={20} />
              <textarea 
                name="description"
                rows="5"
                value={formData.description || ''}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium leading-relaxed resize-none"
                placeholder="Présentez votre activité, vos valeurs et votre culture..."
              ></textarea>
            </div>
          </div>

          <div className="mt-10 flex justify-end">
            <button 
              type="submit" 
              disabled={saving}
              className="bg-slate-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-600 transition-all shadow-lg flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {saving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {saving ? 'Sauvegarde...' : 'Enregistrer les modifications'}
            </button>
          </div>

        </form>
      </motion.div>
    </DashboardLayout>
  );
};

export default CompanyProfile;