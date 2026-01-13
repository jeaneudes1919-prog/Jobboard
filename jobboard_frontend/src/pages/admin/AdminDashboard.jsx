import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Briefcase, Building2, Activity, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users: 0, jobs: 0, companies: 0 });
  const [recentLogs, setRecentLogs] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, logsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/logs'),
          api.get('/admin/users')
        ]);
        setStats(statsRes.data);
        setRecentLogs(logsRes.data);
        setRecentUsers(usersRes.data.slice(0, 3)); 
      } catch (err) {
        console.error("Erreur dashboard", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statsCards = [
    { label: "Utilisateurs", value: stats.users, icon: Users, color: "#2563eb", trend: "Total inscrits" },
    { label: "Offres en ligne", value: stats.jobs, icon: Briefcase, color: "#f97316", trend: "Offres actives" },
    { label: "Entreprises", value: stats.companies, icon: Building2, color: "#10b981", trend: "Partenaires" },
  ];

  if (loading) return <div className="p-10 text-center font-bold text-slate-400">Chargement du QG...</div>;

  return (
    <div className="max-w-7xl mx-auto"> {/* Conteneur centré sans layout */}
        
        <div className="mb-8">
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                <ShieldCheck className="text-blue-600" size={32} /> Super Admin
            </h1>
            <p className="text-slate-500 font-medium">Vue d'ensemble de la santé de la plateforme.</p>
        </div>

        {/* KPI CARDS */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {statsCards.map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <div className={`w-12 h-12 rounded-2xl bg-opacity-10 flex items-center justify-center text-white`} style={{backgroundColor: stat.color}}>
                            <stat.icon size={24} />
                        </div>
                        <span className="text-xs font-bold bg-slate-50 px-2 py-1 rounded-lg text-slate-600">{stat.trend}</span>
                    </div>
                    <h3 className="text-4xl font-black text-slate-900 mb-1">{stat.value}</h3>
                    <p className="text-slate-500 font-bold">{stat.label}</p>
                </div>
            ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* DERNIERS INSCRITS */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-xl text-slate-900">Derniers Inscrits</h3>
                    <Link to="/admin/users" className="text-blue-600 text-sm font-bold hover:underline flex items-center gap-1">
                        Tout voir <ArrowRight size={14}/>
                    </Link>
                </div>
                <div className="space-y-4">
                    {recentUsers.map((u, i) => (
                        <div key={i} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500 uppercase">
                                    {u.email[0]}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 text-sm">{u.email}</p>
                                    <p className="text-xs text-slate-400">ID: {u.id}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase ${
                                    u.role === 'entreprise' ? 'bg-purple-50 text-purple-600' : 
                                    u.role === 'admin' ? 'bg-red-50 text-red-600' :
                                    'bg-blue-50 text-blue-600'
                                }`}>
                                    {u.role}
                                </span>
                                <p className="text-xs text-slate-300 mt-1">{new Date(u.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* SYSTEM LOGS */}
            <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl shadow-slate-900/10">
                <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                    <Activity size={20} className="text-blue-400"/> Logs Serveur
                </h3>
                <div className="space-y-4 font-mono text-sm max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {recentLogs.length > 0 ? recentLogs.map((log, i) => (
                        <div key={i} className="flex gap-3 text-slate-300 border-b border-white/5 pb-2 last:border-0">
                            <span className="opacity-50 text-xs whitespace-nowrap pt-1">
                                {new Date(log.created_at).toLocaleTimeString()}
                            </span>
                            <div>
                                <span className={`font-bold mr-2 ${
                                    log.action.includes('ERREUR') ? 'text-red-400' : 
                                    log.action.includes('LOGIN') ? 'text-blue-400' : 'text-emerald-400'
                                }`}>
                                    [{log.action.split(' ')[0]}]
                                </span>
                                <span className="text-xs">{log.action}</span>
                            </div>
                        </div>
                    )) : (
                        <p className="text-slate-500 italic">Aucun log système enregistré.</p>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

export default AdminDashboard;