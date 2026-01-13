import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  motion, useScroll, useTransform, useSpring, useInView, AnimatePresence 
} from 'framer-motion';
import { 
  Search, MapPin, ArrowRight, Zap, ShieldCheck, Clock, 
  TrendingUp, Users, CheckCircle, ChevronRight, Star, Globe, 
  Briefcase, DollarSign, Award, ArrowUpRight, Menu, X, 
  Linkedin, Twitter, Instagram, Facebook, Mail, Sparkles, 
  PlayCircle, Code2, Server, Database
} from 'lucide-react';
import api from '../api/axios';

// --- DATA MOCKUP (Pour enrichir le contenu visuel) ---
const TESTIMONIALS = [
  {
    name: "Sarah Connors",
    role: "Senior React Dev",
    company: "TechFlow",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80",
    text: "En 3 jours, j'ai reçu 5 offres avec salaire affiché. JobMaster a changé ma vision du recrutement. Plus de perte de temps."
  },
  {
    name: "Marc Duboy",
    role: "CTO",
    company: "Nexus AI",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80",
    text: "La qualité des profils est incomparable. L'IA de matching nous a fait gagner des semaines de sourcing manuel."
  },
  {
    name: "Elena Rodriguez",
    role: "Product Designer",
    company: "Creative Inc",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80",
    text: "L'interface est sublime, le processus est fluide. J'ai trouvé mon dream job en full remote en moins d'une semaine."
  }
];

const FAQS = [
  { q: "Est-ce vraiment gratuit pour les candidats ?", a: "À 100%. Nous ne facturons que les entreprises qui réussissent leurs recrutements. Votre carrière ne devrait pas avoir de prix d'entrée." },
  { q: "Comment fonctionne l'IA de matching ?", a: "Notre algorithme analyse vos compétences techniques (Hard Skills), vos préférences culturelles (Soft Skills) et vos attentes salariales pour vous proposer uniquement des matchs pertinents." },
  { q: "Les salaires sont-ils garantis ?", a: "Oui. Nous exigeons de toutes les entreprises qu'elles affichent une fourchette salariale réelle. Pas de mauvaises surprises au dernier entretien." },
  { q: "Puis-je rester anonyme ?", a: "Absolument. Vous pouvez masquer votre profil aux entreprises de votre choix ou activer le mode 'Furtif' pour n'être visible que si vous postulez." }
];

const LOGOS = ["Google", "Spotify", "Airbnb", "Stripe", "Netflix", "Uber", "Qonto", "Alan", "Revolut", "Discord"];

// --- COMPONENTS ---

const FeatureCard = ({ icon: Icon, title, desc, delay, color }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -5 }}
    className={`p-8 rounded-[2rem] border border-slate-100 bg-white shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group`}
  >
    <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-50 rounded-bl-[100px] -mr-10 -mt-10 transition-transform group-hover:scale-110`}></div>
    <div className={`w-14 h-14 rounded-2xl bg-${color}-50 flex items-center justify-center mb-6 relative z-10 group-hover:bg-${color}-600 transition-colors duration-300`}>
      <Icon className={`text-${color}-600 group-hover:text-white transition-colors duration-300`} size={28} />
    </div>
    <h3 className="text-xl font-black text-slate-900 mb-3 relative z-10">{title}</h3>
    <p className="text-slate-500 font-medium leading-relaxed relative z-10">{desc}</p>
  </motion.div>
);

const StatItem = ({ value, label }) => (
  <div className="text-center px-4 py-6 border-r border-slate-800 last:border-0">
    <motion.div 
      initial={{ scale: 0.5, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 100 }}
      className="text-4xl md:text-6xl font-black text-white mb-2 tracking-tighter"
    >
      {value}
    </motion.div>
    <div className="text-blue-400 font-bold uppercase text-xs tracking-[0.2em]">{label}</div>
  </div>
);

// --- MAIN PAGE ---

const Home = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState(null);

  // Scroll Animations
  const { scrollY } = useScroll();
  const yHero = useTransform(scrollY, [0, 1000], [0, 400]);
  const opacityHero = useTransform(scrollY, [0, 500], [1, 0]);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const { data } = await api.get('/candidates/search'); // Adapter l'endpoint si nécessaire
        setJobs(Array.isArray(data) ? data.slice(0, 3) : []); // On prend top 3 pour la home
      } catch (err) {
        console.error("API Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  return (
    <div className="bg-slate-50 min-h-screen overflow-hidden font-sans selection:bg-blue-200 selection:text-blue-900">
      
      {/* =====================================================================================
          1. HERO SECTION : IMMERSIVE & 3D FEEL
      ===================================================================================== */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-white">
        
        {/* Abstract Background Elements */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-blue-100/40 rounded-full blur-[120px] mix-blend-multiply animate-blob"></div>
          <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-100/40 rounded-full blur-[120px] mix-blend-multiply animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-[-20%] left-[20%] w-[600px] h-[600px] bg-pink-100/40 rounded-full blur-[120px] mix-blend-multiply animate-blob animation-delay-4000"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Content */}
          <motion.div style={{ y: yHero, opacity: opacityHero }} className="text-center lg:text-left pt-10 lg:pt-0">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 mb-8 hover:bg-white hover:shadow-md transition-all cursor-pointer group"
            >
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              <span className="text-sm font-bold text-slate-600 group-hover:text-blue-600 transition-colors">
                Nouveau : Matching IA v2.0 disponible
              </span>
              <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-1 transition-transform"/>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}
              className="text-6xl md:text-7xl lg:text-8xl font-black text-slate-900 tracking-tight leading-[0.95] mb-8"
            >
              Le futur du <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-300% animate-gradient">
                Recrutement Tech.
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="text-xl text-slate-500 font-medium mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Connectez-vous aux 1% des entreprises les plus innovantes. 
              <span className="text-slate-900 font-bold"> Salaires transparents</span>, 
              <span className="text-slate-900 font-bold"> sans lettre de motivation</span>, 
              réponses en 48h.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start"
            >
              <Link to="/offres" className="w-full sm:w-auto px-10 py-5 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-blue-600 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-blue-900/20 flex items-center justify-center gap-3 group">
                Trouver un job <ArrowRight className="group-hover:translate-x-1 transition-transform"/>
              </Link>
              <Link to="/register" className="w-full sm:w-auto px-10 py-5 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-lg hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2">
                <PlayCircle size={20} className="text-slate-400"/> Démo Vidéo
              </Link>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
              className="mt-10 flex items-center justify-center lg:justify-start gap-6 text-sm font-bold text-slate-400"
            >
              <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                    <img src={`https://randomuser.me/api/portraits/men/${i*10}.jpg`} alt="User" className="w-full h-full object-cover"/>
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">+2k</div>
              </div>
              <p>Devs inscrits cette semaine</p>
            </motion.div>
          </motion.div>

          {/* Right Image Composition */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.8 }}
            className="hidden lg:block relative"
          >
             {/* Main Image */}
             <div className="relative z-20 rounded-[3rem] overflow-hidden shadow-2xl shadow-purple-500/20 border-8 border-white">
                <img 
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                  alt="Team working" 
                  className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                />
                
                {/* Floating Card 1 */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute bottom-10 left-10 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/50 max-w-[200px]"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600"><CheckCircle size={20}/></div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">Offre acceptée</p>
                      <p className="text-xs text-slate-500">Il y a 2 min</p>
                    </div>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 w-[80%]"></div>
                  </div>
                </motion.div>

                {/* Floating Card 2 */}
                <motion.div 
                  animate={{ y: [0, 15, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute top-10 right-10 bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/10 text-white"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold">JS</div>
                    <div>
                      <p className="font-bold text-sm">Senior React Dev</p>
                      <p className="text-xs text-slate-400">65k€ - 85k€ • Remote</p>
                    </div>
                  </div>
                </motion.div>
             </div>
             
             {/* Decorative blob behind image */}
             <div className="absolute -inset-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-[4rem] blur-[60px] opacity-20 z-0"></div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================================
          2. SOCIAL PROOF (MARQUEE)
      ===================================================================================== */}
      <section className="py-12 bg-white border-b border-slate-100 overflow-hidden">
        <div className="text-center mb-8">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Ils font confiance à JobMaster</p>
        </div>
        <div className="relative flex w-full overflow-hidden group">
            <div className="animate-marquee whitespace-nowrap flex gap-20">
                {[...LOGOS, ...LOGOS, ...LOGOS].map((logo, i) => (
                    <span key={i} className="text-3xl font-black text-slate-300 hover:text-slate-800 transition-colors cursor-default select-none">
                        {logo}
                    </span>
                ))}
            </div>
            <div className="absolute top-0 left-0 w-40 h-full bg-gradient-to-r from-white to-transparent z-10"></div>
            <div className="absolute top-0 right-0 w-40 h-full bg-gradient-to-l from-white to-transparent z-10"></div>
        </div>
      </section>

      {/* =====================================================================================
          3. BENTO GRID FEATURES
      ===================================================================================== */}
      <section className="py-32 bg-slate-50 relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-20">
                <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <span className="text-blue-600 font-black tracking-widest uppercase text-xs mb-4 block">Pourquoi nous choisir ?</span>
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 mb-6 tracking-tight">
                    L'expérience candidat <br/> <span className="text-blue-600">réinventée.</span>
                  </h2>
                  <p className="text-xl text-slate-500 font-medium">
                    Nous avons supprimé tout ce que vous détestez dans le recrutement (CVs, lettres, attente) pour ne garder que l'essentiel.
                  </p>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-6 grid-rows-2 h-auto md:h-[600px]">
                
                {/* Feature 1: Matching AI (Large) */}
                <motion.div 
                    whileHover={{ scale: 1.01 }}
                    className="md:col-span-4 md:row-span-2 bg-slate-900 rounded-[2.5rem] p-10 lg:p-14 text-white relative overflow-hidden flex flex-col justify-between group"
                >
                    <div className="relative z-10">
                        <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center mb-8 border border-white/10">
                            <Sparkles className="text-yellow-400 animate-pulse" size={32}/>
                        </div>
                        <h3 className="text-3xl lg:text-4xl font-black mb-6">Matching IA Neural™</h3>
                        <p className="text-slate-400 font-medium text-lg leading-relaxed max-w-md">
                            Notre algorithme analyse 50+ points de données (Stack, Expérience, Soft Skills) pour vous connecter aux entreprises qui matchent à 98% avec votre profil.
                        </p>
                    </div>
                    
                    {/* Visualisation Code/Graph */}
                    <div className="absolute right-0 bottom-0 w-[400px] bg-slate-800 rounded-tl-[2rem] p-6 border-t border-l border-slate-700 shadow-2xl translate-x-10 translate-y-10 group-hover:translate-x-5 group-hover:translate-y-5 transition-transform duration-500">
                        <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-4">
                            <div className="w-3 h-3 rounded-full bg-red-500"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <span className="text-xs text-slate-500 font-mono ml-2">match_algorithm.py</span>
                        </div>
                        <div className="space-y-2 font-mono text-xs text-green-400">
                           <p><span className="text-purple-400">const</span> <span className="text-blue-400">score</span> = calculateMatch(user, job);</p>
                           <p><span className="text-purple-400">if</span> (score &gt; <span className="text-orange-400">0.95</span>) {'{'}</p>
                           <p className="pl-4">notifyCandidate(<span className="text-yellow-300">"Perfect Match!"</span>);</p>
                           <p>{'}'}</p>
                        </div>
                    </div>

                    {/* Background glow */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[120px] opacity-30 pointer-events-none"></div>
                </motion.div>

                {/* Feature 2: Salary (Top Right) */}
                <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="md:col-span-2 bg-white border border-slate-200 rounded-[2.5rem] p-8 flex flex-col justify-center relative overflow-hidden"
                >
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center">
                                <DollarSign className="text-green-600" size={24}/>
                            </div>
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">+20% vs Marché</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 mb-2">Transparence Totale</h3>
                        <p className="text-slate-500 text-sm font-medium">Fini les "Salaire selon profil". Toutes nos offres affichent le budget réel.</p>
                    </div>
                </motion.div>

                {/* Feature 3: Speed (Bottom Right) */}
                <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="md:col-span-2 bg-blue-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden"
                >
                     <div className="relative z-10">
                        <Clock className="mb-4 text-blue-200" size={32} />
                        <h3 className="text-xl font-black mb-2">Réponse en 48h</h3>
                        <p className="text-blue-100 text-sm font-medium">Les recruteurs s'engagent à traiter votre candidature sous 2 jours ouvrés.</p>
                     </div>
                     <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white opacity-10 rounded-full"></div>
                </motion.div>

            </div>
        </div>
      </section>

      {/* =====================================================================================
          4. LIVE JOBS SECTION
      ===================================================================================== */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">Dernières pépites 💎</h2>
                    <p className="text-lg text-slate-500 font-medium">Sélectionnées manuellement ce matin.</p>
                </div>
                <Link to="/offres" className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-slate-50 text-slate-900 font-bold hover:bg-slate-900 hover:text-white transition-all shadow-sm hover:shadow-lg border border-slate-100">
                    Explorer tout le catalogue <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform"/>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1,2,3].map(i => <div key={i} className="h-[350px] bg-slate-100 rounded-[2.5rem] animate-pulse"></div>)
                ) : jobs.length > 0 ? (
                    jobs.map((job, i) => (
                        <motion.div 
                            key={job.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: i * 0.1 }}
                            whileHover={{ y: -8 }}
                            className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-lg hover:shadow-2xl transition-all duration-300 group flex flex-col justify-between h-full relative overflow-hidden"
                        >
                            {/* Decorative gradient top */}
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            
                            <div>
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl font-black text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all duration-300 border border-slate-100">
                                        {job.company_name?.[0] || <Briefcase size={24}/>}
                                    </div>
                                    <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-black uppercase tracking-wide border border-blue-100">
                                        {job.contract_type || 'CDI'}
                                    </span>
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">{job.title}</h3>
                                <p className="text-slate-500 font-bold mb-6 flex items-center gap-2">
                                    <Globe size={16}/> {job.company_name}
                                </p>
                                
                                <div className="space-y-3 mb-8">
                                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                        <MapPin size={18} className="text-slate-400"/> {job.location || 'Paris / Remote'}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                                        <DollarSign size={18} className="text-green-500"/> {job.salary_min ? `${job.salary_min/1000}k€ - ${job.salary_max/1000}k€` : 'Salaire compétitif'}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {(job.tags || "React,Node,AWS").split(',').slice(0,3).map(tag => (
                                        <span key={tag} className="px-3 py-1 bg-slate-50 rounded-lg text-xs font-bold text-slate-500 border border-slate-100">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <Link to={`/offres/${job.id}`} className="flex items-center justify-center w-full py-4 bg-slate-50 rounded-2xl font-bold text-slate-900 group-hover:bg-blue-600 group-hover:text-white transition-all gap-2 shadow-sm">
                                Voir l'offre <ArrowRight size={18}/>
                            </Link>
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-3 text-center py-24 bg-slate-50 rounded-[3rem] border border-dashed border-slate-200">
                        <Briefcase size={48} className="mx-auto text-slate-300 mb-4"/>
                        <h3 className="text-2xl font-black text-slate-400">Aucune offre pour le moment</h3>
                        <p className="text-slate-400">Revenez plus tard, ça bouge vite !</p>
                    </div>
                )}
            </div>
        </div>
      </section>

      {/* =====================================================================================
          5. TESTIMONIALS (CAROUSEL LOOK)
      ===================================================================================== */}
      <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
        {/* Background Texture */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-slate-900 via-transparent to-slate-900 z-10"></div>
        
        <div className="container mx-auto px-6 relative z-20">
            <div className="text-center mb-16">
                <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold text-xs uppercase tracking-widest mb-6">
                    <Star size={12} fill="currentColor"/> Wall of Love
                </div>
                <h2 className="text-4xl md:text-5xl font-black">Validé par la communauté</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {TESTIMONIALS.map((t, i) => (
                    <motion.div 
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.2 }}
                        className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-8 rounded-[2rem] hover:bg-slate-800 transition-colors"
                    >
                        <div className="flex gap-1 mb-6">
                            {[1,2,3,4,5].map(star => <Star key={star} size={16} className="text-yellow-400" fill="currentColor"/>)}
                        </div>
                        <p className="text-slate-300 text-lg leading-relaxed mb-8 italic">"{t.text}"</p>
                        <div className="flex items-center gap-4">
                            <img src={t.image} alt={t.name} className="w-12 h-12 rounded-full border-2 border-slate-700 object-cover"/>
                            <div>
                                <h4 className="font-bold text-white">{t.name}</h4>
                                <p className="text-sm text-slate-500 font-medium">{t.role} @ {t.company}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
      </section>

      {/* =====================================================================================
          6. STATS (BIG NUMBERS)
      ===================================================================================== */}
      <section className="py-20 bg-blue-600 relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                <StatItem value="15k+" label="Développeurs" />
                <StatItem value="98%" label="Taux de match" />
                <StatItem value="14j" label="Temps moyen" />
                <StatItem value="4.9/5" label="Avis Trustpilot" />
            </div>
        </div>
        {/* Pattern Background */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(45deg,transparent_25%,#000_25%,#000_50%,transparent_50%,transparent_75%,#000_75%,#000_100%)] bg-[size:20px_20px]"></div>
      </section>

      {/* =====================================================================================
          7. FAQ SECTION
      ===================================================================================== */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6 max-w-4xl">
            <h2 className="text-4xl font-black text-slate-900 text-center mb-16">Questions Fréquentes</h2>
            
            <div className="space-y-4">
                {FAQS.map((faq, i) => (
                    <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 transition-all hover:border-blue-200">
                        <button 
                            onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                            className="w-full px-8 py-6 flex items-center justify-between text-left font-bold text-slate-900 text-lg"
                        >
                            {faq.q}
                            <ChevronRight className={`transition-transform duration-300 ${activeFaq === i ? 'rotate-90 text-blue-600' : 'text-slate-400'}`} />
                        </button>
                        <AnimatePresence>
                            {activeFaq === i && (
                                <motion.div 
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <p className="px-8 pb-8 text-slate-600 leading-relaxed font-medium">
                                        {faq.a}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* =====================================================================================
          8. CTA FINAL (BIG IMPACT)
      ===================================================================================== */}
      <section className="py-24 px-6 bg-white">
        <div className="container mx-auto max-w-7xl">
            <div className="bg-slate-900 rounded-[3rem] p-12 md:p-24 text-center text-white relative overflow-hidden shadow-2xl shadow-slate-900/30">
                
                <div className="relative z-10 max-w-3xl mx-auto">
                    <h2 className="text-5xl md:text-7xl font-black mb-8 leading-tight tracking-tighter">
                        Votre prochain job <br/> commence ici.
                    </h2>
                    <p className="text-slate-400 text-xl md:text-2xl mb-12 font-medium leading-relaxed">
                        Rejoignez la plateforme où les talents tech prennent le contrôle de leur carrière. Gratuit. Sans spam.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/register" className="bg-white text-slate-900 px-12 py-5 rounded-2xl font-black text-lg hover:scale-105 transition-transform shadow-xl flex items-center justify-center gap-2">
                            Créer mon profil <ArrowRight size={20}/>
                        </Link>
                        <Link to="/login" className="px-12 py-5 rounded-2xl font-bold text-lg border border-white/10 hover:bg-white/10 transition-colors backdrop-blur-sm">
                            Connexion
                        </Link>
                    </div>
                    <p className="mt-8 text-sm text-slate-500 font-bold">Pas de carte bancaire requise • Annulation à tout moment</p>
                </div>
                
                {/* Background Blobs */}
                <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-600 rounded-full blur-[150px] opacity-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-600 rounded-full blur-[150px] opacity-30 translate-x-1/3 translate-y-1/3 pointer-events-none"></div>
            </div>
        </div>
      </section>

      {/* =====================================================================================
          9. MEGA FOOTER
      ===================================================================================== */}
      <footer className="bg-white pt-24 pb-12 border-t border-slate-100">
        <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-20">
                
                {/* Brand Column */}
                <div className="lg:col-span-2">
                    <Link to="/" className="flex items-center gap-2 mb-6 group">
                        <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-xl group-hover:scale-110 transition-transform">J</div>
                        <span className="font-black text-2xl text-slate-900 tracking-tight">JobMaster.</span>
                    </Link>
                    <p className="text-slate-500 font-medium leading-relaxed mb-8 max-w-sm">
                        La première plateforme de recrutement tech qui met les développeurs au centre du jeu. Transparence, rapidité et meilleurs salaires.
                    </p>
                    <div className="flex gap-4">
                        {[Twitter, Linkedin, Instagram, Facebook].map((Icon, i) => (
                            <a key={i} href="#" className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-900 hover:text-white transition-all">
                                <Icon size={18}/>
                            </a>
                        ))}
                    </div>
                </div>

                {/* Links Columns */}
                <div>
                    <h4 className="font-black text-slate-900 mb-6 uppercase tracking-wider text-xs">Candidats</h4>
                    <ul className="space-y-4 text-slate-500 font-medium">
                        <li><Link to="/offres" className="hover:text-blue-600 transition-colors">Toutes les offres</Link></li>
                        <li><Link to="/salaires" className="hover:text-blue-600 transition-colors">Simulateur salaire</Link></li>
                        <li><Link to="/tech-radar" className="hover:text-blue-600 transition-colors flex items-center gap-2">Tech Radar <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full">New</span></Link></li>
                        <li><Link to="/guide" className="hover:text-blue-600 transition-colors">Guide carrière</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-black text-slate-900 mb-6 uppercase tracking-wider text-xs">Entreprises</h4>
                    <ul className="space-y-4 text-slate-500 font-medium">
                        <li><Link to="/post-job" className="hover:text-blue-600 transition-colors">Poster une offre</Link></li>
                        <li><Link to="/pricing" className="hover:text-blue-600 transition-colors">Tarifs</Link></li>
                        <li><Link to="/sourcing" className="hover:text-blue-600 transition-colors">Sourcing IA</Link></li>
                        <li><Link to="/api" className="hover:text-blue-600 transition-colors">API Docs</Link></li>
                    </ul>
                </div>

                {/* Newsletter Column */}
                <div className="lg:col-span-2">
                    <h4 className="font-black text-slate-900 mb-6 uppercase tracking-wider text-xs">Newsletter Tech</h4>
                    <p className="text-slate-500 text-sm mb-4">Recevez chaque lundi le top 5 des offres de la semaine.</p>
                    <form className="flex gap-2">
                        <input 
                            type="email" 
                            placeholder="votre@email.com" 
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium placeholder:text-slate-400"
                        />
                        <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors">
                            OK
                        </button>
                    </form>
                </div>
            </div>

            <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm font-bold text-slate-400">
                <p>&copy; 2025 JobMaster Inc. Paris, France.</p>
                <div className="flex gap-8">
                    <Link to="/legal" className="hover:text-slate-900 transition-colors">Mentions Légales</Link>
                    <Link to="/privacy" className="hover:text-slate-900 transition-colors">Confidentialité</Link>
                    <Link to="/cookies" className="hover:text-slate-900 transition-colors">Cookies</Link>
                </div>
            </div>
        </div>
      </footer>

    </div>
  );
};

export default Home;