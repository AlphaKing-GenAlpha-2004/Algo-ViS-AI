import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- Types ---
  interface GameNode {
    id: string;
    value?: number;
    children?: GameNode[];
  }

  interface Step {
    nodeId: string;
    type: "visit" | "evaluate" | "prune";
    alpha?: number;
    beta?: number;
    value?: number;
    depth: number;
  }

  // --- Algorithms ---

  // 1. Tree Generator (Helper)
  const generateTreeData = (depth: number, branching: number, range: [number, number]): GameNode => {
    const createNode = (d: number, prefix: string): GameNode => {
      const node: GameNode = { id: prefix };
      if (d === 0) {
        node.value = Math.floor(Math.random() * (range[1] - range[0] + 1)) + range[0];
        return node;
      }
      node.children = Array.from({ length: branching }, (_, i) => 
        createNode(d - 1, `${prefix}-${i}`)
      );
      return node;
    };
    return createNode(depth, "root");
  };

  // 2. Minimax & Alpha-Beta
  const minimax = (node: GameNode, depth: number, isMax: boolean, steps: Step[]): { value: number; path: string[] } => {
    steps.push({ nodeId: node.id, type: "visit", depth });
    if (!node.children || node.children.length === 0 || depth === 0) {
      const val = node.value || 0;
      steps.push({ nodeId: node.id, type: "evaluate", value: val, depth });
      return { value: val, path: [node.id] };
    }
    let best = isMax ? -Infinity : Infinity;
    let bestPath: string[] = [];
    for (const child of node.children) {
      const { value: val, path } = minimax(child, depth - 1, !isMax, steps);
      if (isMax) {
        if (val > best) {
          best = val;
          bestPath = [node.id, ...path];
        }
      } else {
        if (val < best) {
          best = val;
          bestPath = [node.id, ...path];
        }
      }
    }
    steps.push({ nodeId: node.id, type: "evaluate", value: best, depth });
    return { value: best, path: bestPath };
  };

  const alphabeta = (node: GameNode, depth: number, alpha: number, beta: number, isMax: boolean, steps: Step[]): { value: number; path: string[] } => {
    steps.push({ nodeId: node.id, type: "visit", depth, alpha, beta });
    if (!node.children || node.children.length === 0 || depth === 0) {
      const val = node.value || 0;
      steps.push({ nodeId: node.id, type: "evaluate", value: val, depth, alpha, beta });
      return { value: val, path: [node.id] };
    }

    let best = isMax ? -Infinity : Infinity;
    let bestPath: string[] = [];
    for (const child of node.children) {
      const { value: val, path } = alphabeta(child, depth - 1, alpha, beta, !isMax, steps);
      if (isMax) {
        if (val > best) {
          best = val;
          bestPath = [node.id, ...path];
        }
        alpha = Math.max(alpha, best);
      } else {
        if (val < best) {
          best = val;
          bestPath = [node.id, ...path];
        }
        beta = Math.min(beta, best);
      }

      if (beta <= alpha) {
        const prune = (n: GameNode) => {
          if (n.children) n.children.forEach(c => {
            steps.push({ nodeId: c.id, type: "prune", depth: depth - 1 });
            prune(c);
          });
        };
        const idx = node.children.indexOf(child);
        for (let i = idx + 1; i < node.children.length; i++) {
          steps.push({ nodeId: node.children[i].id, type: "prune", depth: depth - 1 });
          prune(node.children[i]);
        }
        break;
      }
    }
    steps.push({ nodeId: node.id, type: "evaluate", value: best, depth, alpha, beta });
    return { value: best, path: bestPath };
  };

  // 3. Graph Coloring
  const solveGraphColoring = (adj: number[][], m: number) => {
    const n = adj.length;
    const colors = new Array(n).fill(0);
    const steps: any[] = [];

    const isSafe = (v: number, c: number, colors: number[]) => {
      for (let i = 0; i < n; i++) {
        if (adj[v][i] === 1 && c === colors[i]) return false;
      }
      return true;
    };

    const backtrack = (v: number): boolean => {
      if (v === n) return true;

      for (let c = 1; c <= m; c++) {
        steps.push({ node: v, color: c, type: "try" });
        if (isSafe(v, c, colors)) {
          colors[v] = c;
          steps.push({ node: v, color: c, type: "assign" });
          if (backtrack(v + 1)) return true;
          colors[v] = 0;
          steps.push({ node: v, color: 0, type: "backtrack" });
        } else {
          steps.push({ node: v, color: c, type: "conflict" });
        }
      }
      return false;
    };

    const success = backtrack(0);
    return { success, colors, steps };
  };

  // 3. Graph Generator
  const generateRandomGraph = (n: number, density: number) => {
    const adj = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.random() < density) {
          adj[i][j] = 1;
          adj[j][i] = 1;
        }
      }
    }
    return adj;
  };

  // --- API Routes ---
  app.post("/api/minimax", (req, res) => {
    const { depth, branching, range } = req.body;
    const tree = generateTreeData(depth, branching, range || [-10, 10]);
    const steps: Step[] = [];
    const startTime = Date.now();
    const { value: result, path: optimalPath } = minimax(tree, depth, true, steps);
    res.json({ result, optimalPath, steps, tree, metrics: { nodesVisited: steps.length, time: Date.now() - startTime } });
  });

  app.post("/api/alphabeta", (req, res) => {
    const { depth, branching, range } = req.body;
    const tree = generateTreeData(depth, branching, range || [-10, 10]);
    const steps: Step[] = [];
    const startTime = Date.now();
    const { value: result, path: optimalPath } = alphabeta(tree, depth, -Infinity, Infinity, true, steps);
    const pruned = steps.filter(s => s.type === "prune").length;
    res.json({ 
      result, optimalPath, steps, tree, 
      metrics: { 
        nodesVisited: steps.length, 
        prunedCount: pruned,
        time: Date.now() - startTime,
        efficiency: ((pruned / (steps.length + pruned)) * 100).toFixed(2)
      } 
    });
  });

  app.post("/api/graphcolor", (req, res) => {
    const { n, density, m } = req.body;
    const adj = generateRandomGraph(n, density);
    const startTime = Date.now();
    const result = solveGraphColoring(adj, m);
    res.json({ ...result, adj, metrics: { time: Date.now() - startTime, states: result.steps.length } });
  });

  // --- Vite Integration ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
