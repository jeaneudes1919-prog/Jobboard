import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api from '../../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, BellOff, Search, MapPin, Trash2, Plus, Loader2, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CandidateAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  
  // État pour le formulaire de nouvelle alerte
  const [newAlert, setNewAlert] = useState({ keyword: '', location: '' });

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const { data } = await api.get('/candidates/alerts');
      setAlerts(data);
    } catch (error) {
      console.error("Erreur alertes", error);
    } finally {
      setLoading(false);
    }
  };

  const createAlert = async (e) => {
    e.preventDefault();
    if (!newAlert.keyword) return toast.error("Le mot-clé est obligatoire");

    try {
      const { data } = await api.post('/candidates/alerts', newAlert);
      setAlerts([data, ...alerts]);
      setNewAlert({ keyword: '', location: '' });
      setIsCreating(false);
      toast.success("Alerte créée avec succès !");
    } catch (error) {
      toast.error("Erreur lors de la création");
    }
  };

  const deleteAlert = async (id) => {
    try {
      await api.delete(`/candidates/alerts/${id}`);
      setAlerts(alerts.filter(a => a.id !== id));
      toast.success("Alerte supprimée");
    } catch (error) {
      toast.error("Erreur lors de la suppression");
    }
  };

  return (
    <DashboardLayout role="candidat">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Alertes Emploi</h1>
          <p className="text-slate-500 font-medium">Soyez averti dès qu'une offre correspond à vos critères.</p>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg ${
            isCreating ? 'bg-slate-100 text-slate-600' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200'
          }`}
        >
          {isCreating ? 'Annuler' : <><Plus size={20} /> Créer une alerte</>}
        </button>
      </div>

      <AnimatePresence>
        {isCreating && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-6 rounded-[2rem] border border-blue-100 shadow-xl shadow-blue-500/5 mb-8"
          >
            <form onSubmit={createAlert} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
                <input 
                  type="text" placeholder="Mot-clé (ex: React, Designer...)" 
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  value={newAlert.keyword}
                  onChange={(e) => setNewAlert({...newAlert, keyword: e.target.value})}
                />
              </div>
              <div className="relative">
                <MapPin className="absolute left-4 top-3.5 text-slate-400" size={20} />
                <input 
                  type="text" placeholder="Ville ou région..." 
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  value={newAlert.location}
                  onChange={(e) => setNewAlert({...newAlert, location: e.target.value})}
                />
              </div>
              <button type="submit" className="bg-slate-900 text-white font-bold rounded-xl hover:bg-blue-600 transition-all active:scale-95">
                Activer l'alerte
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-300" size={40} /></div>
      ) : alerts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {alerts.map((alert) => (
              <motion.div
                key={alert.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <Bell size={24} />
                  </div>
                  <button 
                    onClick={() => deleteAlert(alert.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 mb-1">{alert.keyword}</h3>
                <div className="flex items-center gap-2 text-slate-500 font-medium text-sm mb-4">
                  <MapPin size={14} /> {alert.location || 'Partout en France'}
                </div>

                <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-green-600 text-xs font-bold uppercase tracking-wider">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Actif
                  </span>
                  <span className="text-slate-400 text-xs font-medium flex items-center gap-1">
                    <Mail size={12} /> Email quotidien
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
            <BellOff size={32} />
          </div>
          <h3 className="text-slate-900 font-bold text-xl mb-2">Aucune alerte active</h3>
          <p className="text-slate-500 max-w-xs mx-auto mb-8">
            Créez une alerte pour être le premier informé dès qu'un job correspond à vos critères.
          </p>
          <button 
            onClick={() => setIsCreating(true)}
            className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-lg"
          >
            Lancer ma première alerte
          </button>
        </div>
      )}
    </DashboardLayout>
  );
};

export default CandidateAlerts;