import React, { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Briefcase, MapPin, DollarSign, FileText, Plus, X, 
  Send, AlertCircle, CheckCircle2 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const PostJob = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // États du formulaire
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    contract_type: 'CDI',
    salary_min: '',
    salary_max: '',
    description: ''
  });

  // Gestion spécifique pour les Tags (Compétences)
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Ajouter un tag avec "Entrée"
  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' && tagInput.trim() !== '') {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  // Supprimer un tag
  const removeTag = (indexToRemove) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.location) {
      return toast.error("Veuillez remplir les champs obligatoires");
    }

    setLoading(true);
    try {
      // On envoie les données au format attendu par le backend
      const payload = {
        ...formData,
        tags: tags // Envoi du tableau de tags
      };

      await api.post('/companies/jobs', payload);
      
      toast.success("Offre publiée avec succès !");
      // Redirection vers le dashboard après 1.5s
      setTimeout(() => navigate('/dashboard-entreprise'), 1500);

    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la publication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="entreprise">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Nouvelle Offre</h1>
          <p className="text-slate-500 font-medium mt-2">Attirez les meilleurs talents en détaillant votre poste.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 p-6 md:p-10 border border-slate-100">
          
          {/* SECTION 1 : INFOS PRINCIPALES */}
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Titre du poste <span className="text-red-500">*</span></label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-4 text-slate-400" size={20} />
                <input 
                  type="text" 
                  name="title"
                  placeholder="Ex: Développeur React Senior"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-bold text-slate-900 placeholder:font-medium placeholder:text-slate-400"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Lieu <span className="text-red-500">*</span></label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-4 text-slate-400" size={20} />
                  <input 
                    type="text" 
                    name="location"
                    placeholder="Ex: Paris, Télétravail..."
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-900"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Type de contrat</label>
                <div className="relative">
                  <FileText className="absolute left-4 top-4 text-slate-400" size={20} />
                  <select 
                    name="contract_type"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-900 appearance-none cursor-pointer"
                    value={formData.contract_type}
                    onChange={handleChange}
                  >
                    <option value="CDI">CDI</option>
                    <option value="CDD">CDD</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Stage">Stage</option>
                    <option value="Alternance">Alternance</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-slate-100 my-8" />

          {/* SECTION 2 : DÉTAILS & SALAIRE */}
          <div className="space-y-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Salaire Min (€)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-4 text-slate-400" size={20} />
                  <input 
                    type="number" 
                    name="salary_min"
                    placeholder="Ex: 35000"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                    value={formData.salary_min}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Salaire Max (€)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-4 text-slate-400" size={20} />
                  <input 
                    type="number" 
                    name="salary_max"
                    placeholder="Ex: 50000"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
                    value={formData.salary_max}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* TAGS INPUT */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Compétences clés (Appuyez sur Entrée)</label>
              <div className="p-2 bg-slate-50 border border-slate-100 rounded-2xl focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white transition-all flex flex-wrap gap-2 min-h-[60px]">
                {tags.map((tag, index) => (
                  <span key={index} className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-xl text-sm font-bold animate-fadeIn">
                    {tag}
                    <button type="button" onClick={() => removeTag(index)} className="hover:text-blue-900"><X size={14} /></button>
                  </span>
                ))}
                <input 
                  type="text" 
                  placeholder={tags.length === 0 ? "Ex: React, Node.js, Anglais..." : ""}
                  className="flex-1 bg-transparent outline-none min-w-[150px] px-2 py-1.5 font-medium text-slate-900 placeholder:text-slate-400"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
              </div>
              <p className="text-xs text-slate-400 mt-2 ml-1 font-medium flex items-center gap-1">
                <AlertCircle size={12} /> Ajoutez jusqu'à 5 compétences principales
              </p>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Description du poste <span className="text-red-500">*</span></label>
              <textarea 
                name="description"
                rows="6"
                placeholder="Décrivez les missions, le profil recherché et les avantages..."
                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-700 leading-relaxed resize-none"
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="flex justify-end">
            <button 
              type="submit" 
              disabled={loading}
              className="w-full md:w-auto bg-slate-900 text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-blue-600 transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>Publier en cours...</>
              ) : (
                <>Publier l'offre <Send size={20} /></>
              )}
            </button>
          </div>

        </form>
      </motion.div>
    </DashboardLayout>
  );
};

export default PostJob;