import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface GraphVisualizerProps {
  nodes: { id: number; color?: number }[];
  links: { source: number; target: number }[];
  activeNode?: number;
  conflictNode?: number;
}

const COLORS = [
  "#E4E3E0", // Default
  "#FF6B6B", // Color 1
  "#4ECDC4", // Color 2
  "#FFD93D", // Color 3
  "#6C5CE7", // Color 4
  "#A8E6CF", // Color 5
  "#FF9F43", // Color 6
  "#00D2D3", // Color 7
  "#54A0FF", // Color 8
  "#5F27CD", // Color 9
  "#EE5253", // Color 10
];

export default function GraphVisualizer({ nodes, links, activeNode, conflictNode }: GraphVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<any, any>>(null);
  const gRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined>>(null);
  const d3NodesRef = useRef<any[]>([]);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const width = 600;
    const height = 400;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const container = svg.append("g");
    gRef.current = container;

    // Add zoom support
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 5])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
      });

    svg.call(zoom as any);

    // Create persistent nodes for D3
    d3NodesRef.current = nodes.map(n => ({ ...n }));
    const d3Links = links.map(l => ({ 
      source: typeof l.source === 'object' ? (l.source as any).id : l.source,
      target: typeof l.target === 'object' ? (l.target as any).id : l.target
    }));

    const simulation = d3.forceSimulation(d3NodesRef.current)
      .force("link", d3.forceLink(d3Links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    simulationRef.current = simulation;

    const link = container.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(d3Links)
      .enter().append("line")
      .attr("stroke", "#141414")
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 2);

    const node = container.append("g")
      .attr("class", "nodes")
      .selectAll("circle")
      .data(d3NodesRef.current)
      .enter().append("circle")
      .attr("r", 20)
      .attr("stroke", "#141414")
      .attr("stroke-width", 2)
      .attr("fill", (d: any) => COLORS[d.color || 0]);

    const labels = container.append("g")
      .attr("class", "labels")
      .selectAll("text")
      .data(d3NodesRef.current)
      .enter().append("text")
      .attr("dy", ".35em")
      .attr("text-anchor", "middle")
      .attr("font-size", "12px")
      .attr("font-family", "monospace")
      .text((d: any) => d.id);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);

      labels
        .attr("x", (d: any) => d.x)
        .attr("y", (d: any) => d.y);
    });

    return () => {
      simulation.stop();
    };
  }, [nodes.length, links.length]);

  useEffect(() => {
    if (!gRef.current || d3NodesRef.current.length === 0) return;

    // Update the color of the persistent D3 nodes
    nodes.forEach(n => {
      const d3Node = d3NodesRef.current.find(dn => dn.id === n.id);
      if (d3Node) d3Node.color = n.color;
    });

    // Update the visual attributes of the circles
    gRef.current.select(".nodes").selectAll("circle")
      .attr("fill", (d: any) => COLORS[d.color || 0])
      .attr("stroke", (d: any) => {
        if (d.id === activeNode) return "#141414";
        if (d.id === conflictNode) return "#ff4444";
        return "#141414";
      })
      .attr("stroke-width", (d: any) => (d.id === activeNode || d.id === conflictNode) ? 4 : 2);

  }, [nodes, activeNode, conflictNode]);

  return (
    <div className="w-full bg-white/50 border border-[#141414] rounded-lg p-4 overflow-hidden">
      <svg ref={svgRef} width="600" height="400" className="mx-auto block" />
    </div>
  );
}
