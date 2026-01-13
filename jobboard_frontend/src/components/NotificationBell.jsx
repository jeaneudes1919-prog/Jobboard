import React, { useState, useEffect } from 'react';
import { Bell, Info, Briefcase, X, Circle } from 'lucide-react';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch (err) {
      console.error("Erreur notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // On vérifie les nouvelles notifs toutes les minutes
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkAsRead = async () => {
    if (unreadCount === 0) return;
    try {
      await api.patch('/notifications/read');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative">
      {/* Bouton Cloche */}
      <button 
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) handleMarkAsRead();
        }}
        className="p-2 text-slate-400 hover:text-blue-600 transition-colors relative"
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Menu déroulant */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              className="absolute right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
            >
              <div className="p-4 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <span className="font-bold text-slate-900">Notifications</span>
                <button onClick={() => setIsOpen(false)}><X size={16} className="text-slate-400" /></button>
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map(n => (
                    <Link 
                      key={n.id} 
                      to={n.link || '#'} 
                      className={`flex gap-3 p-4 hover:bg-slate-50 transition-colors border-b border-slate-50 ${!n.is_read ? 'bg-blue-50/30' : ''}`}
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="mt-1">
                        {n.title.toLowerCase().includes('offre') ? 
                          <Briefcase size={16} className="text-blue-600" /> : 
                          <Info size={16} className="text-slate-400" />
                        }
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{n.title}</p>
                        <p className="text-xs text-slate-500 line-clamp-2">{n.message}</p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="p-8 text-center text-sm text-slate-400">Aucune notification</p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;