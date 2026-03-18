import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Zap, Clock, Trash2, History, BarChart3 } from 'lucide-react';

interface HistoryItem {
  timestamp: string;
  algorithm: string;
  nodes: number;
  time: number;
}

const ALGO_COLORS: Record<string, string> = {
  'Minimax': '#4338ca', // Indigo
  'Alpha-Beta': '#047857', // Emerald
  'Graph Coloring': '#b45309', // Amber
};

export default function ComparisonPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('algo_history') || '[]');
    setHistory(saved);
  }, []);

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all execution history?')) {
      localStorage.removeItem('algo_history');
      setHistory([]);
    }
  };

  const algos = ['Minimax', 'Alpha-Beta', 'Graph Coloring'];

  // Prepare data for the last 10 runs of each algorithm
  const chartData = Array.from({ length: 10 }, (_, i) => {
    const entry: any = { name: `${i + 1}` };
    algos.forEach(algo => {
      const algoRuns = history.filter(h => h.algorithm === algo);
      // Get the last 10 runs for this specific algorithm
      const last10 = algoRuns.slice(-10);
      const run = last10[i];
      
      if (run) {
        // Use normalized keys for Recharts dataKey
        const key = algo.replace(/[^a-zA-Z0-9]/g, '');
        entry[`${key}_nodes`] = run.nodes;
        entry[`${key}_time`] = run.time;
      }
    });
    return entry;
  });

  const hasData = history.length > 0;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <header className="flex justify-between items-end mb-12">
        <div>
          <h2 className="text-4xl font-serif italic mb-2">Algorithm Comparison</h2>
          <p className="opacity-60">Performance tracking for the last 10 executions of each algorithm.</p>
        </div>
        {hasData && (
          <button 
            onClick={clearHistory}
            className="flex items-center gap-2 px-4 py-2 border border-rose-500/30 text-rose-500 rounded-xl text-sm hover:bg-rose-500 hover:text-white transition-all"
          >
            <Trash2 size={16} /> Clear History
          </button>
        )}
      </header>

      {!hasData ? (
        <div className="bg-white border-2 border-dashed border-[#141414]/10 p-20 rounded-3xl text-center">
          <History size={48} className="mx-auto mb-4 opacity-20" />
          <p className="font-serif italic text-xl opacity-40">No execution data recorded yet.</p>
          <p className="text-sm opacity-30 mt-2">Run some algorithms to see the comparison here.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-12 mb-12">
            {/* Nodes Explored Chart */}
            <div className="bg-white border border-[#141414] p-8 rounded-2xl shadow-sm">
              <div className="flex items-center gap-2 mb-8 font-bold text-sm uppercase tracking-wider">
                <Zap size={16} className="text-amber-500" /> Nodes Explored (Last 10 Runs)
              </div>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      fontSize={11} 
                      tick={{ fill: '#666' }}
                      label={{ value: 'Execution Index (Last 10)', position: 'insideBottom', offset: -10, fontSize: 10, opacity: 0.5 }}
                    />
                    <YAxis 
                      fontSize={11} 
                      tick={{ fill: '#666' }}
                      label={{ value: 'Nodes Count', angle: -90, position: 'insideLeft', fontSize: 10, opacity: 0.5 }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#141414', border: 'none', borderRadius: '8px', color: '#E4E3E0', fontSize: '12px' }}
                      itemStyle={{ padding: '2px 0' }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    {algos.map(algo => (
                      <Line 
                        key={algo}
                        type="monotone" 
                        dataKey={`${algo.replace(/[^a-zA-Z0-9]/g, '')}_nodes`} 
                        name={algo}
                        stroke={ALGO_COLORS[algo]} 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: ALGO_COLORS[algo], strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 6, strokeWidth: 0 }}
                        connectNulls
                        animationDuration={1000}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Execution Time Chart */}
            <div className="bg-white border border-[#141414] p-8 rounded-2xl shadow-sm">
              <div className="flex items-center gap-2 mb-8 font-bold text-sm uppercase tracking-wider">
                <Clock size={16} className="text-indigo-500" /> Execution Time (Last 10 Runs)
              </div>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      fontSize={11} 
                      tick={{ fill: '#666' }}
                      label={{ value: 'Execution Index (Last 10)', position: 'insideBottom', offset: -10, fontSize: 10, opacity: 0.5 }}
                    />
                    <YAxis 
                      fontSize={11} 
                      tick={{ fill: '#666' }}
                      unit="ms"
                      label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft', fontSize: 10, opacity: 0.5 }}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#141414', border: 'none', borderRadius: '8px', color: '#E4E3E0', fontSize: '12px' }}
                      itemStyle={{ padding: '2px 0' }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    {algos.map(algo => (
                      <Line 
                        key={algo}
                        type="monotone" 
                        dataKey={`${algo.replace(/[^a-zA-Z0-9]/g, '')}_time`} 
                        name={algo}
                        stroke={ALGO_COLORS[algo]} 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: ALGO_COLORS[algo], strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 6, strokeWidth: 0 }}
                        connectNulls
                        animationDuration={1000}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-[#141414] text-[#E4E3E0] p-8 rounded-3xl overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 size={24} className="text-emerald-400" />
              <h3 className="text-xl font-serif italic">Recent Activity Log</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm font-mono">
                <thead>
                  <tr className="border-b border-white/10 opacity-40 uppercase text-[10px] tracking-widest">
                    <th className="pb-4">Timestamp</th>
                    <th className="pb-4">Algorithm</th>
                    <th className="pb-4">Nodes</th>
                    <th className="pb-4">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {history.slice().reverse().slice(0, 10).map((item, idx) => (
                    <tr key={idx} className="group hover:bg-white/5 transition-colors">
                      <td className="py-4 opacity-60">{new Date(item.timestamp).toLocaleString()}</td>
                      <td className="py-4">
                        <span className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: ALGO_COLORS[item.algorithm] }} />
                          {item.algorithm}
                        </span>
                      </td>
                      <td className="py-4 text-amber-400 font-bold">{item.nodes.toLocaleString()}</td>
                      <td className="py-4 text-indigo-400">{item.time}ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
