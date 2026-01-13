import React from 'react';
import { motion } from 'framer-motion';
import { Building2, MapPin, Globe, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Companies = () => {
  const mockCompanies = [
    { id: 1, name: "Nebula AI", industry: "Intelligence Artificielle", location: "Paris", logo: "N" },
    { id: 2, name: "Canopy", industry: "GreenTech", location: "Lyon", logo: "C" },
    { id: 3, name: "Stripe", industry: "FinTech", location: "Remote", logo: "S" }
  ];

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-6">
        <h1 className="text-4xl font-black text-slate-900 mb-4">Entreprises visionnaires</h1>
        <p className="text-slate-500 text-lg mb-12">Découvrez les équipes qui construisent le futur.</p>

        <div className="grid md:grid-cols-3 gap-8">
          {mockCompanies.map((company) => (
            <motion.div key={company.id} whileHover={{ y: -10 }} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <div className="w-16 h-16 bg-slate-900 text-white rounded-2xl flex items-center justify-center text-2xl font-black mb-6">
                {company.logo}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{company.name}</h3>
              <p className="text-blue-600 font-bold text-sm mb-4">{company.industry}</p>
              <div className="flex items-center gap-2 text-slate-400 text-sm mb-6">
                <MapPin size={16} /> {company.location}
              </div>
              <Link to={`/entreprises/${company.id}`} className="flex items-center justify-center w-full py-4 bg-slate-50 rounded-2xl font-bold hover:bg-slate-900 hover:text-white transition-all gap-2">
                Voir le profil <ArrowRight size={18} />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Companies;