import React from 'react';
import { LayoutDashboard, GitBranch, Share2, Palette, Binary, BarChart3 } from 'lucide-react';
import { cn } from '../utils';

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  setActivePage: (page: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'minimax', label: 'Minimax', icon: GitBranch },
  { id: 'alphabeta', label: 'Alpha-Beta', icon: Share2 },
  { id: 'graphcolor', label: 'Graph Coloring', icon: Palette },
  { id: 'comparison', label: 'Comparison', icon: BarChart3 },
];

export default function Layout({ children, activePage, setActivePage }: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-[#141414] bg-[#E4E3E0] z-50">
        <div className="p-8 border-bottom border-[#141414]">
          <h1 className="font-serif italic text-2xl font-bold tracking-tight">LogicLens AI</h1>
          <p className="text-[10px] uppercase tracking-widest opacity-50 mt-1">Algorithm Visualizer</p>
        </div>
        
        <nav className="mt-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-8 py-4 text-sm font-medium transition-all duration-200 border-b border-[#141414]/10 hover:bg-[#141414] hover:text-[#E4E3E0]",
                activePage === item.id && "bg-[#141414] text-[#E4E3E0]"
              )}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="pl-64 min-h-screen">
        <header className="h-20 border-b border-[#141414] flex items-center px-12 justify-between bg-[#E4E3E0]/80 backdrop-blur-sm sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <span className="text-[11px] uppercase tracking-widest opacity-50 font-mono">Session: Active</span>
            <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="flex items-center gap-6">
            <span className="font-serif italic text-sm opacity-70">"Intelligence is the ability to adapt to change."</span>
          </div>
        </header>

        <div className="p-12">
          {children}
        </div>
      </main>
    </div>
  );
}
