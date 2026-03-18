import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { GameNode, AlgorithmStep } from '../types';

interface TreeVisualizerProps {
  data: GameNode;
  currentStep?: AlgorithmStep;
  prunedNodes: Set<string>;
  evaluatedNodes: Map<string, number>;
  activeNodes: Set<string>;
  optimalPath?: string[];
}

export default function TreeVisualizer({ data, currentStep, prunedNodes, evaluatedNodes, activeNodes, optimalPath = [] }: TreeVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data) return;

    const width = 800;
    const height = 500;
    const margin = { top: 40, right: 40, bottom: 40, left: 40 };

    const optimalSet = new Set(optimalPath);

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const container = svg.append("g");

    // Add zoom support
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 3])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
      });

    svg.call(zoom as any);

    const g = container.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const treeLayout = d3.tree<GameNode>().size([width - margin.left - margin.right, height - margin.top - margin.bottom]);
    const root = d3.hierarchy(data);
    treeLayout(root);

    // Links
    g.selectAll(".link")
      .data(root.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", (d: any) => {
        if (prunedNodes.has(d.target.data.id)) return "#ff4444";
        if (optimalSet.has(d.source.data.id) && optimalSet.has(d.target.data.id)) return "#4ECDC4";
        return "#141414";
      })
      .attr("stroke-width", (d: any) => (optimalSet.has(d.source.data.id) && optimalSet.has(d.target.data.id)) ? 3 : 1.5)
      .attr("stroke-dasharray", (d: any) => prunedNodes.has(d.target.data.id) ? "4,4" : "0")
      .attr("d", d3.linkVertical()
        .x((d: any) => d.x)
        .y((d: any) => d.y) as any
      );

    // Nodes
    const node = g.selectAll(".node")
      .data(root.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", (d: any) => `translate(${d.x},${d.y})`);

    node.append("circle")
      .attr("r", 20)
      .attr("fill", (d: any) => {
        if (prunedNodes.has(d.data.id)) return "#ffcccc";
        if (activeNodes.has(d.data.id)) return "#141414";
        if (optimalSet.has(d.data.id)) return "#4ECDC4";
        return "#E4E3E0";
      })
      .attr("stroke", (d: any) => optimalSet.has(d.data.id) ? "#141414" : "#141414")
      .attr("stroke-width", (d: any) => optimalSet.has(d.data.id) ? 3 : 2);

    node.append("text")
      .attr("dy", ".35em")
      .attr("text-anchor", "middle")
      .attr("font-size", "10px")
      .attr("font-family", "monospace")
      .attr("fill", (d: any) => activeNodes.has(d.data.id) ? "#E4E3E0" : "#141414")
      .text((d: any) => {
        if (evaluatedNodes.has(d.data.id)) return evaluatedNodes.get(d.data.id);
        if (d.data.value !== undefined && (!d.children || d.children.length === 0)) return d.data.value;
        return "";
      });

    // Labels for Alpha/Beta if present in current step
    if (currentStep && currentStep.nodeId) {
       const activeNode = root.descendants().find(d => d.data.id === currentStep.nodeId);
       if (activeNode && (currentStep.alpha !== undefined || currentStep.beta !== undefined)) {
          const labelGroup = g.append("g")
            .attr("transform", `translate(${activeNode.x + 25},${activeNode.y})`);
          
          if (currentStep.alpha !== undefined) {
             labelGroup.append("text")
               .attr("font-size", "10px")
               .attr("font-family", "monospace")
               .attr("fill", "#141414")
               .text(`α: ${currentStep.alpha === -Infinity ? "-∞" : currentStep.alpha}`);
          }
          if (currentStep.beta !== undefined) {
             labelGroup.append("text")
               .attr("dy", "1.2em")
               .attr("font-size", "10px")
               .attr("font-family", "monospace")
               .attr("fill", "#141414")
               .text(`β: ${currentStep.beta === Infinity ? "∞" : currentStep.beta}`);
          }
       }
    }

  }, [data, currentStep, prunedNodes, evaluatedNodes, activeNodes]);

  return (
    <div className="w-full overflow-auto bg-white/50 border border-[#141414] rounded-lg p-4">
      <svg ref={svgRef} width="800" height="500" className="mx-auto" />
    </div>
  );
}
