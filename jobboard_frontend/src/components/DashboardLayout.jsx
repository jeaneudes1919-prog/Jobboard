import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './SideBar';
import { Menu } from 'lucide-react';

const DashboardLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* SIDEBAR PERSISTANT (Ne bougera jamais au clic) */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* CONTENEUR PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-72 transition-all duration-300">
        
        {/* HEADER MOBILE (Visible uniquement sur mobile) */}
        <div className="lg:hidden bg-white border-b border-slate-100 p-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-sm">J</div>
             <span className="font-bold text-lg text-slate-900">JobMaster</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 bg-slate-50 rounded-lg text-slate-600"
          >
            <Menu size={24} />
          </button>
        </div>

        {/* ZONE DE CONTENU DYNAMIQUE */}
        <main className="flex-1 w-full p-4 md:p-8">
          {/* L'Outlet injecte ici les composants AdminDashboard, AdminUsers, etc. */}
          <Outlet /> 
        </main>
        
      </div>
    </div>
  );
};

export default DashboardLayout;