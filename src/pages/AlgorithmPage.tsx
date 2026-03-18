import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, FastForward, Settings2, Info, GitBranch } from 'lucide-react';
import TreeVisualizer from '../components/TreeVisualizer';
import { GameNode, AlgorithmStep } from '../types';
import { cn } from '../utils';

const generateTree = (depth: number, branching: number, idPrefix = "root"): GameNode => {
  const node: GameNode = { id: idPrefix };
  if (depth === 0) {
    node.value = Math.floor(Math.random() * 20) - 10;
    return node;
  }
  node.children = Array.from({ length: branching }, (_, i) => 
    generateTree(depth - 1, branching, `${idPrefix}-${i}`)
  );
  return node;
};

export default function MinimaxPage({ isAlphaBeta = false }: { isAlphaBeta?: boolean }) {
  const [depth, setDepth] = useState(3);
  const [branching, setBranching] = useState(2);
  const [range, setRange] = useState<[number, number]>([-10, 10]);
  const [tree, setTree] = useState<GameNode | null>(null);
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [optimalPath, setOptimalPath] = useState<string[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  
  const [prunedNodes, setPrunedNodes] = useState<Set<string>>(new Set());
  const [evaluatedNodes, setEvaluatedNodes] = useState<Map<string, number>>(new Map());
  const [activeNodes, setActiveNodes] = useState<Set<string>>(new Set());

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
    const endpoint = isAlphaBeta ? '/api/alphabeta' : '/api/minimax';
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ depth, branching, range })
    });
    const data = await response.json();
    setTree(data.tree);
    setSteps(data.steps);
    setMetrics(data.metrics);
    setOptimalPath(data.optimalPath || []);
    setCurrentStepIdx(0);
    setIsPlaying(true);
    
    // Save metrics for comparison
    saveMetrics(isAlphaBeta ? 'Alpha-Beta' : 'Minimax', data.metrics.nodesVisited, data.metrics.time);
    
    // Reset visual state
    setPrunedNodes(new Set());
    setEvaluatedNodes(new Map());
    setActiveNodes(new Set());
  };

  const reset = () => {
    setTree(null);
    setSteps([]);
    setMetrics(null);
    setCurrentStepIdx(-1);
    setIsPlaying(false);
    setPrunedNodes(new Set());
    setEvaluatedNodes(new Map());
    setActiveNodes(new Set());
  };

  const nextStep = useCallback(() => {
    if (currentStepIdx < steps.length - 1) {
      const nextIdx = currentStepIdx + 1;
      const step = steps[nextIdx];
      
      if (step.type === 'visit') {
        setActiveNodes(new Set([step.nodeId!]));
      } else if (step.type === 'evaluate') {
        setEvaluatedNodes(prev => new Map(prev).set(step.nodeId!, step.value!));
        setActiveNodes(new Set([step.nodeId!]));
      } else if (step.type === 'prune') {
        setPrunedNodes(prev => new Set(prev).add(step.nodeId!));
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
          <h2 className="text-4xl font-serif italic mb-2">
            {isAlphaBeta ? 'Alpha-Beta Pruning' : 'Minimax Algorithm'}
          </h2>
          <p className="opacity-60">
            {isAlphaBeta 
              ? 'Optimized search by eliminating suboptimal branches.' 
              : 'Recursive strategy for optimal moves in zero-sum games.'}
          </p>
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
        {/* Controls */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white border border-[#141414] p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-6 font-bold text-sm uppercase tracking-wider">
              <Settings2 size={16} /> Parameters
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase opacity-50 mb-2">Tree Depth: {depth}</label>
                <input 
                  type="range" min="1" max="8" value={depth} 
                  onChange={(e) => setDepth(parseInt(e.target.value))}
                  className="w-full accent-[#141414]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase opacity-50 mb-2">Branching Factor: {branching}</label>
                <input 
                  type="range" min="2" max="6" value={branching} 
                  onChange={(e) => setBranching(parseInt(e.target.value))}
                  className="w-full accent-[#141414]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase opacity-50 mb-2">Value Range: [{range[0]}, {range[1]}]</label>
                <div className="flex gap-2">
                  <input 
                    type="number" value={range[0]} 
                    onChange={(e) => setRange([parseInt(e.target.value), range[1]])}
                    className="w-1/2 border border-[#141414] p-1 rounded text-xs font-mono"
                  />
                  <input 
                    type="number" value={range[1]} 
                    onChange={(e) => setRange([range[0], parseInt(e.target.value)])}
                    className="w-1/2 border border-[#141414] p-1 rounded text-xs font-mono"
                  />
                </div>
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

          <div className="bg-[#141414] text-[#E4E3E0] p-6 rounded-2xl">
            <div className="flex items-center gap-2 mb-4 font-bold text-sm uppercase tracking-wider">
              <Info size={16} /> Metrics
            </div>
            <div className="space-y-4 font-mono text-sm">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="opacity-50">Nodes:</span>
                <span>{metrics?.nodesVisited || 0}</span>
              </div>
              {isAlphaBeta && (
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="opacity-50">Pruned:</span>
                  <span className="text-rose-400">{metrics?.prunedCount || 0}</span>
                </div>
              )}
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="opacity-50">Time:</span>
                <span>{metrics?.time || 0}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-50">Steps:</span>
                <span>{currentStepIdx + 1} / {steps.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Visualization */}
        <div className="lg:col-span-3">
          {tree ? (
            <TreeVisualizer 
              data={tree} 
              currentStep={steps[currentStepIdx]}
              prunedNodes={prunedNodes}
              evaluatedNodes={evaluatedNodes}
              activeNodes={activeNodes}
              optimalPath={optimalPath}
            />
          ) : (
            <div className="w-full h-[500px] border-2 border-dashed border-[#141414]/20 rounded-2xl flex flex-col items-center justify-center text-[#141414]/40">
               <GitBranch size={48} className="mb-4 opacity-20" />
               <p className="font-serif italic text-xl">Configure parameters and click solve to generate tree</p>
            </div>
          )}
          
          <div className="mt-8 bg-white border border-[#141414] p-6 rounded-2xl min-h-[100px]">
            <h4 className="text-xs font-mono uppercase opacity-50 mb-4">Execution Log</h4>
            <div className="space-y-2 max-h-[150px] overflow-y-auto font-mono text-xs">
              {steps.slice(0, currentStepIdx + 1).map((step, i) => (
                <div key={i} className="flex gap-4 border-l-2 border-[#141414] pl-4 py-1">
                  <span className="opacity-40">[{i}]</span>
                  <span className={cn(
                    step.type === 'prune' ? 'text-rose-500' : 
                    step.type === 'evaluate' ? 'text-emerald-600' : ''
                  )}>
                    {step.type.toUpperCase()}: Node {step.nodeId} 
                    {step.value !== undefined && ` → Value: ${step.value}`}
                    {step.alpha !== undefined && ` | α: ${step.alpha === -Infinity ? '-∞' : step.alpha} β: ${step.beta === Infinity ? '∞' : step.beta}`}
                  </span>
                </div>
              ))}
              {currentStepIdx === -1 && <p className="opacity-30 italic">Algorithm idle. Press solve to begin.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
