import React from 'react';
import { motion } from 'motion/react';
import { GitBranch, Share2, Palette, ArrowRight } from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

const modules = [
  {
    id: 'minimax',
    title: 'Minimax Algorithm',
    description: 'Explore the fundamental decision-making algorithm in game theory. Visualize how MAX and MIN players compete to find the optimal strategy.',
    icon: GitBranch,
    color: 'bg-indigo-100 text-indigo-700'
  },
  {
    id: 'alphabeta',
    title: 'Alpha-Beta Pruning',
    description: 'See how search efficiency is dramatically improved by pruning branches that cannot influence the final decision.',
    icon: Share2,
    color: 'bg-emerald-100 text-emerald-700'
  },
  {
    id: 'graphcolor',
    title: 'Graph Coloring',
    description: 'Solve constraint satisfaction problems by assigning colors to nodes such that no two adjacent nodes share the same color.',
    icon: Palette,
    color: 'bg-amber-100 text-amber-700'
  }
];

export default function Dashboard({ onNavigate }: DashboardProps) {
  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-12">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-serif italic mb-4"
        >
          Algorithm Intelligence Hub
        </motion.h2>
        <p className="text-lg opacity-60 max-w-2xl">
          LogicLens AI provides a deep dive into classical AI search and constraint satisfaction algorithms through interactive visualizations and real-time computation.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {modules.map((module, idx) => (
          <motion.div
            key={module.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => onNavigate(module.id)}
            className="group cursor-pointer bg-white border border-[#141414] p-8 rounded-2xl hover:bg-[#141414] hover:text-[#E4E3E0] transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className={`w-12 h-12 rounded-xl ${module.color} flex items-center justify-center mb-6 group-hover:bg-white/10 group-hover:text-white transition-colors`}>
                <module.icon size={24} />
              </div>
              <h3 className="text-2xl font-bold mb-3">{module.title}</h3>
              <p className="opacity-70 leading-relaxed mb-8">{module.description}</p>
            </div>
            
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest group-hover:gap-4 transition-all">
              Launch Visualizer <ArrowRight size={14} />
            </div>
          </motion.div>
        ))}
      </div>

      <section className="mt-20 border-t border-[#141414] pt-12">
        <div className="flex justify-between items-end">
          <div>
            <h4 className="font-serif italic text-3xl mb-2">Performance Analytics</h4>
            <p className="opacity-60">Compare algorithm efficiency across different problem sizes.</p>
          </div>
          <button 
            onClick={() => onNavigate('comparison')}
            className="px-6 py-3 border border-[#141414] rounded-full text-sm font-medium hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
          >
            View Comparison Panel
          </button>
        </div>
      </section>
    </div>
  );
}
