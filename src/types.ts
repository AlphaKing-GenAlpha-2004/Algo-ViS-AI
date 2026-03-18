export interface GameNode {
  id: string;
  value?: number;
  children?: GameNode[];
  x?: number;
  y?: number;
}

export interface AlgorithmStep {
  nodeId?: string;
  node?: number;
  type: string;
  alpha?: number;
  beta?: number;
  value?: number;
  depth?: number;
  color?: number;
  char?: string;
  digit?: number;
  mapping?: Record<string, number>;
}

export interface Metrics {
  nodesVisited: number;
  executionTime: number;
  prunedCount?: number;
  statesExplored?: number;
}
