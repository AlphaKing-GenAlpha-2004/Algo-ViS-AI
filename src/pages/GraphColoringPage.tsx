import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Settings2, Info, Plus, Trash2, Palette } from 'lucide-react';
import GraphVisualizer from '../components/GraphVisualizer';
import { AlgorithmStep } from '../types';

const INITIAL_NODES = [
  { id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }
];
const INITIAL_LINKS = [
  { source: 0, target: 1 },
  { source: 1, target: 2 },
  { source: 2, target: 3 },
  { source: 3, target: 4 },
  { source: 4, target: 0 },
  { source: 0, target: 2 }
];

export default function GraphColoringPage() {
  const [nNodes, setNNodes] = useState(10);
  const [density, setDensity] = useState(0.3);
  const [mColors, setMColors] = useState(3);
  const [nodes, setNodes] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  
  const [visualNodes, setVisualNodes] = useState<any[]>([]);
  const [activeNode, setActiveNode] = useState<number>();
  const [conflictNode, setConflictNode] = useState<number>();

  const saveMetrics = (algoName: string, nodes: number, time: number) => {
    const history = JSON.parse(localStorage.getItem('algo_history') || '[]');
    history.push({
      timestamp: new Date().toISOString(),
      algorithm: algoName,
      nodes,
      time
    });
    localStorage.setItem('algo_history', JSON.stringify(history));
  };

  const solve = async () => {
    const response = await fetch('/api/graphcolor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ n: nNodes, density, m: mColors })
    });
    const data = await response.json();
    
    const newNodes = Array.from({ length: nNodes }, (_, i) => ({ id: i }));
    const newLinks: any[] = [];
    data.adj.forEach((row: number[], i: number) => {
      row.forEach((val, j) => {
        if (val === 1 && i < j) newLinks.push({ source: i, target: j });
      });
    });

    setNodes(newNodes);
    setLinks(newLinks);
    setVisualNodes(newNodes.map(n => ({ ...n })));
    setSteps(data.steps);
    setMetrics(data.metrics);
    setIsSuccess(data.success);
    setCurrentStepIdx(-1);
    setIsPlaying(true);

    // Save metrics for comparison
    saveMetrics('Graph Coloring', data.steps.length, data.metrics.time);
  };

  const reset = () => {
    setNodes([]);
    setLinks([]);
    setVisualNodes([]);
    setSteps([]);
    setMetrics(null);
    setCurrentStepIdx(-1);
    setIsPlaying(false);
    setActiveNode(undefined);
    setConflictNode(undefined);
    setIsSuccess(null);
  };

  const nextStep = useCallback(() => {
    if (currentStepIdx < steps.length - 1) {
      const nextIdx = currentStepIdx + 1;
      const step = steps[nextIdx];
      
      setActiveNode(step.node);
      if (step.type === 'assign' || step.type === 'try' || step.type === 'backtrack') {
        setVisualNodes(prev => prev.map(n => n.id === step.node ? { ...n, color: step.color } : n));
        setConflictNode(undefined);
      } else if (step.type === 'conflict') {
        setConflictNode(step.node);
      }
      
      setCurrentStepIdx(nextIdx);
    } else {
      setIsPlaying(false);
    }
  }, [currentStepIdx, steps]);

  useEffect(() => {
    let timer: any;
    if (isPlaying && currentStepIdx < steps.length - 1) {
      timer = setTimeout(nextStep, speed);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIdx, steps, speed, nextStep]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-start mb-12">
        <div>
          <h2 className="text-4xl font-serif italic mb-2">Graph Coloring</h2>
          <p className="opacity-60">Backtracking solver for map coloring and scheduling problems.</p>
        </div>
        
        <div className="flex gap-4">
          <button onClick={reset} className="p-3 border border-[#141414] rounded-xl hover:bg-[#141414] hover:text-[#E4E3E0] transition-all">
            <RotateCcw size={20} />
          </button>
          <button 
            onClick={solve} 
            disabled={isPlaying || steps.length > 0}
            className="px-6 py-3 bg-[#141414] text-[#E4E3E0] rounded-xl font-medium flex items-center gap-2 hover:opacity-90 disabled:opacity-50"
          >
            <Play size={18} /> Solve
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white border border-[#141414] p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-6 font-bold text-sm uppercase tracking-wider">
              <Settings2 size={16} /> Parameters
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase opacity-50 mb-2">Number of Nodes: {nNodes}</label>
                <input 
                  type="range" min="3" max="50" value={nNodes} 
                  onChange={(e) => setNNodes(parseInt(e.target.value))}
                  className="w-full accent-[#141414]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase opacity-50 mb-2">Graph Density: {density.toFixed(2)}</label>
                <input 
                  type="range" min="0.05" max="0.5" step="0.05" value={density} 
                  onChange={(e) => setDensity(parseFloat(e.target.value))}
                  className="w-full accent-[#141414]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase opacity-50 mb-2">Available Colors: {mColors}</label>
                <input 
                  type="range" min="2" max="10" value={mColors} 
                  onChange={(e) => setMColors(parseInt(e.target.value))}
                  className="w-full accent-[#141414]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase opacity-50 mb-2">Speed: {speed}ms</label>
                <input 
                  type="range" min="50" max="2000" step="50" value={speed} 
                  onChange={(e) => setSpeed(parseInt(e.target.value))}
                  className="w-full accent-[#141414]"
                />
              </div>
            </div>
          </div>

          {isSuccess !== null && !isPlaying && (
            <div className={`mt-4 p-4 rounded-xl font-bold text-center ${isSuccess ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
              {isSuccess ? 'Solution Found!' : 'No Solution Possible'}
            </div>
          )}

          <div className="bg-[#141414] text-[#E4E3E0] p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-4 font-bold text-sm uppercase tracking-wider">
              <Info size={16} /> Status
            </div>
            <div className="space-y-4 font-mono text-sm">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="opacity-50">Nodes:</span>
                <span>{nodes.length}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="opacity-50">Edges:</span>
                <span>{links.length}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="opacity-50">Time:</span>
                <span>{metrics?.time || 0}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-50">Steps:</span>
                <span>{currentStepIdx + 1}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          {nodes.length > 0 ? (
            <GraphVisualizer 
              nodes={visualNodes} 
              links={links} 
              activeNode={activeNode}
              conflictNode={conflictNode}
            />
          ) : (
            <div className="w-full h-[400px] border-2 border-dashed border-[#141414]/20 rounded-2xl flex flex-col items-center justify-center text-[#141414]/40">
               <Palette size={48} className="mb-4 opacity-20" />
               <p className="font-serif italic text-xl">Configure parameters and click solve to generate graph</p>
            </div>
          )}
          
          <div className="mt-8 bg-white border border-[#141414] p-6 rounded-2xl min-h-[100px]">
            <h4 className="text-xs font-mono uppercase opacity-50 mb-4">Backtracking Log</h4>
            <div className="space-y-2 max-h-[150px] overflow-y-auto font-mono text-xs">
              {steps.slice(0, currentStepIdx + 1).map((step, i) => (
                <div key={i} className="flex gap-4 border-l-2 border-[#141414] pl-4 py-1">
                  <span className="opacity-40">[{i}]</span>
                  <span className={step.type === 'conflict' ? 'text-rose-500' : step.type === 'assign' ? 'text-emerald-600' : ''}>
                    {step.type.toUpperCase()}: Node {step.node} 
                    {step.color !== undefined && ` → Color ${step.color}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
