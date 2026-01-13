import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { User, Ban, CheckCircle, Search, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data);
    } catch (err) {
      toast.error("Erreur chargement utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  // NOUVELLE LOGIQUE DE BLOCAGE
  const handleBlock = async (userId, currentBlockStatus) => {
    try {
      // Si currentBlockStatus est true (il est bloqué), on veut le débloquer (false)
      // Si currentBlockStatus est false (il est actif), on veut le bloquer (true)
      const newStatus = !currentBlockStatus;

      await api.patch(`/admin/users/${userId}/block`, { block: newStatus });
      
      // Mise à jour locale immédiate de la colonne is_blocked
      setUsers(prevUsers => prevUsers.map(user => 
        user.id === userId 
        ? { ...user, is_blocked: newStatus } 
        : user
      ));

      toast.success(newStatus ? "Utilisateur bloqué" : "Utilisateur réactivé");
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de l'action");
    }
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-10 text-center font-bold text-slate-400">Chargement...</div>;

  return (
    <div className="max-w-7xl mx-auto">
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Utilisateurs ({users.length})</h1>
          <p className="text-slate-500">Gérez les accès et la sécurité.</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20}/>
          <input 
            type="text" 
            placeholder="Rechercher par email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm w-full md:w-80"
          />
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-xs tracking-wider">
              <tr>
                <th className="p-6">Utilisateur</th>
                <th className="p-6">Rôle</th>
                <th className="p-6">Statut</th>
                <th className="p-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 uppercase font-bold">
                        {user.email[0]}
                      </div>
                      <span className="font-bold text-slate-700 text-sm flex items-center gap-2">
                        <Mail size={14} className="text-slate-400"/> {user.email}
                      </span>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-600' :
                      user.role === 'entreprise' ? 'bg-blue-100 text-blue-600' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  
                  {/* COLONNE STATUT BASÉE SUR IS_BLOCKED */}
                  <td className="p-6">
                    {user.is_blocked ? (
                      <span className="flex items-center gap-1.5 text-red-500 font-bold text-xs">
                        <Ban size={14}/> Bloqué
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-green-600 font-bold text-xs">
                        <CheckCircle size={14}/> Actif
                      </span>
                    )}
                  </td>

                  {/* BOUTONS D'ACTION INVERSÉS */}
                  <td className="p-6 text-right">
                    {user.role !== 'admin' && (
                      <button 
                        // On passe l'état actuel de is_blocked
                        onClick={() => handleBlock(user.id, user.is_blocked)}
                        className={`p-2 rounded-lg transition-colors ${
                          user.is_blocked 
                          ? 'bg-green-50 text-green-500 hover:bg-green-100' // Vert pour débloquer
                          : 'bg-red-50 text-red-500 hover:bg-red-100'       // Rouge pour bloquer
                        }`}
                        title={user.is_blocked ? "Débloquer l'accès" : "Bloquer l'accès"}
                      >
                        {user.is_blocked ? <CheckCircle size={18} /> : <Ban size={18} />}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;