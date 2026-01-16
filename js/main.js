import { Graph } from './data-structures/Graph.js';
import { CanvasEngine } from './visualizer/CanvasEngine.js';
import { bfsGenerator } from './algorithms/bfs.js';
import { dfsGenerator } from './algorithms/dfs.js';
import { dijkstraGenerator } from './algorithms/dijkstra.js';
import { bellmanfordGenerator } from './algorithms/bellmanford.js';
import { kruskalGenerator } from './algorithms/kruskal.js';
import { nQueenGenerator } from './algorithms/nqueen.js';
import { GridEngine } from './visualizer/GridEngine.js';

const ALGO_INFO = {
    bfs: {
        title: "Breadth First Search (BFS)",
        type: "Graph Traversal",
        time: "O(V + E)",
        space: "O(V)",
        pseudocode: `// Java Implementation
void BFS(int startNode) {
    boolean[] visited = new boolean[V];
    Queue<Integer> queue = new LinkedList<>();

    visited[startNode] = true;
    queue.add(startNode);

    while (!queue.isEmpty()) {
        int u = queue.poll();
        System.out.print(u + " ");

        for (int v : adj[u]) {
            if (!visited[v]) {
                visited[v] = true;
                queue.add(v);
            }
        }
    }
}`
    },
    dfs: {
        title: "Depth First Search (DFS)",
        type: "Graph Traversal",
        time: "O(V + E)",
        space: "O(V)",
        pseudocode: `// Java Implementation
void DFS(int u, boolean[] visited) {
    visited[u] = true;
    System.out.print(u + " ");

    for (int v : adj[u]) {
        if (!visited[v]) {
            DFS(v, visited);
        }
    }
}`
    },
    dijkstra: {
        title: "Dijkstra's Algorithm",
        type: "Shortest Path (Greedy)",
        time: "O(E log V)",
        space: "O(V)",
        pseudocode: `// Java Implementation
void dijkstra(int start) {
    PriorityQueue<Node> pq = new PriorityQueue<>();
    int[] dist = new int[V];
    Arrays.fill(dist, Integer.MAX_VALUE);

    dist[start] = 0;
    pq.add(new Node(start, 0));

    while (!pq.isEmpty()) {
        Node current = pq.poll();
        int u = current.id;

        for (Node neighbor : adj[u]) {
            if (dist[u] + neighbor.weight < dist[neighbor.id]) {
                dist[neighbor.id] = dist[u] + neighbor.weight;
                pq.add(new Node(neighbor.id, dist[neighbor.id]));
            }
        }
    }
}`
    },
    bellmanford: {
        title: "Bellman-Ford Algorithm",
        type: "Shortest Path (DP)",
        time: "O(VE)",
        space: "O(V)",
        pseudocode: `// Java Implementation
void bellmanFord(int start) {
    int[] dist = new int[V];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[start] = 0;

    for (int i = 1; i < V; i++) {
        for (Edge e : edges) {
            if (dist[e.src] != Integer.MAX_VALUE && 
                dist[e.src] + e.weight < dist[e.dest]) {
                dist[e.dest] = dist[e.src] + e.weight;
            }
        }
    }
}`
    },
    kruskal: {
        title: "Kruskal's Algorithm",
        type: "Minimum Spanning Tree (Greedy)",
        time: "O(E log E)",
        space: "O(V)",
        pseudocode: `// Java Implementation
void kruskal() {
    Collections.sort(edges); // Sort by weight
    DisjointSet ds = new DisjointSet(V);
    
    for (Edge e : edges) {
        if (ds.find(e.src) != ds.find(e.dest)) {
            ds.union(e.src, e.dest);
            mst.add(e);
        }
    }
}`
    },
    nqueen: {
        title: "N-Queen Problem",
        type: "Backtracking",
        time: "O(N!)",
        space: "O(N²)",
        pseudocode: `// Java Implementation
boolean solveNQueen(int board[][], int col) {
    if (col >= N) return true;

    for (int i = 0; i < N; i++) {
        if (isSafe(board, i, col)) {
            board[i][col] = 1;
            if (solveNQueen(board, col + 1)) return true;
            board[i][col] = 0; // Backtrack
        }
    }
    return false;
}`
    }
};

const LEGENDS = {
    graph: [
        { label: 'Unvisited', color: '#94a3b8' },      // Gray - default
        { label: 'Visited', color: '#ec4899' },        // Pink - visited
        { label: 'Current', color: '#6366f1' },        // Indigo - highlight/current
        { label: 'Queue/Stack', color: '#fbbf24' },    // Yellow - visiting/queue
        { label: 'Path/MST', color: '#34d399' }        // Green - finalPath
    ],
    nqueen: [
        { label: 'Empty', color: '#94a3b8' },          // Gray
        { label: 'Queen', color: '#6366f1' },          // Indigo/Blue
        { label: 'Safe', color: '#34d399' },           // Green
        { label: 'Conflict', color: '#f87171' }        // Red
    ]
};

class App {
    constructor() {
        this.currentAlgo = 'bfs';
        this.graph = new Graph();
        this.engine = new CanvasEngine('mainCanvas');
        this.gridEngine = new GridEngine('nqueen-board');
        this.speed = 500; // ms per step
        this.isPlaying = false;
        this.generator = null; // Current algorithm generator
        this.state = {}; // Current state from generator

        this.initUI();
        this.resize();
        this.loadAlgorithm('bfs');
    }

    initUI() {
        // Navigation (Navbar)
        document.querySelectorAll('.nav-link-custom').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.nav-link-custom').forEach(l => l.classList.remove('active'));
                e.target.classList.add('active');

                const algo = e.target.dataset.algo;

                // Collapse navbar on mobile
                const navbarCollapse = document.getElementById('navbarNav');
                if (window.getComputedStyle(navbarCollapse).display !== 'none' && window.innerWidth < 992) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    if (bsCollapse) bsCollapse.hide();
                }

                this.loadAlgorithm(algo);
            });
        });

        // Controls
        document.getElementById('playBtn').addEventListener('click', () => this.togglePlay());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());

        const speedRange = document.getElementById('speedRange');
        speedRange.addEventListener('input', (e) => {
            // Invert logic: higher value = lower delay
            this.speed = 1000 - (e.target.value * 90);
        });
    }

    resize() {
        this.engine.resize();
        if (this.currentAlgo !== 'nqueen') {
            this.engine.drawGraph(this.graph, this.state);
        }
    }

    loadAlgorithm(algo) {
        this.currentAlgo = algo;
        this.updateInfoPanel(algo);
        this.stop();
        this.state = {};

        const canvasContainer = document.getElementById('mainCanvas');
        const nqueenBoard = document.getElementById('nqueen-board');

        if (algo === 'nqueen') {
            canvasContainer.classList.add('d-none');
            nqueenBoard.classList.remove('d-none');
        } else {
            canvasContainer.classList.remove('d-none');
            nqueenBoard.classList.add('d-none');
            // Init Graph - Generate a new one on algo switch for freshness
            this.graph.generateRandomGraph(6, this.engine.canvas.width, this.engine.canvas.height);

            // Enable weights for Shortest Path and MST
            if (['dijkstra', 'bellmanford', 'kruskal'].includes(algo)) {
                this.graph.isWeighted = true;
            } else {
                this.graph.isWeighted = false;
            }

            this.engine.drawGraph(this.graph);
            this.populateNodeSelects();
        }
    }

    updateInfoPanel(algo) {
        const info = ALGO_INFO[algo];
        document.getElementById('page-title').innerText = info.title;
        document.getElementById('time-complexity').innerText = info.time;
        document.getElementById('space-complexity').innerText = info.space;
        document.getElementById('algo-paradigm').innerText = info.type;
        document.getElementById('pseudocode-display').innerHTML = `<pre class="mb-0 text-white">${info.pseudocode}</pre>`;

        // Update Legend
        const legendContainer = document.getElementById('legend');
        legendContainer.innerHTML = '';
        const legendType = algo === 'nqueen' ? 'nqueen' : 'graph';

        LEGENDS[legendType].forEach(item => {
            const badge = document.createElement('span');
            badge.className = 'badge rounded-pill';
            badge.style.backgroundColor = item.color;
            badge.style.color = '#ffffff';
            badge.innerText = item.label;
            legendContainer.appendChild(badge);
        });
    }

    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.start();
        }
    }

    populateNodeSelects() {
        // Show Settings only for Shortest Path and MST
        const showSettings = ['dijkstra', 'bellmanford', 'kruskal'].includes(this.currentAlgo);
        const settingsCard = document.getElementById('settings-card');

        if (!showSettings) {
            settingsCard.classList.add('d-none');
            return;
        }
        settingsCard.classList.remove('d-none');

        const startSelect = document.getElementById('startNodeSelect');
        const targetSelect = document.getElementById('targetNodeSelect');
        startSelect.innerHTML = '';
        targetSelect.innerHTML = '';

        this.graph.nodes.forEach(node => {
            const label = `Node ${node.label}`;
            const opt1 = new Option(label, node.id);
            const opt2 = new Option(label, node.id);
            startSelect.add(opt1);
            targetSelect.add(opt2);
        });

        // Smart Defaults
        if (startSelect.options.length > 0) startSelect.selectedIndex = 0; // First node
        if (targetSelect.options.length > 1) targetSelect.selectedIndex = targetSelect.options.length - 1; // Last node
    }

    start() {
        this.isPlaying = true;
        document.getElementById('playBtn').innerHTML = '<i class="bi bi-pause-fill"></i> Pause';

        if (!this.generator) {
            // Read Config
            const startNodeId = parseInt(document.getElementById('startNodeSelect').value) || 0;
            const targetNodeId = parseInt(document.getElementById('targetNodeSelect').value) || 0;

            if (this.currentAlgo === 'bfs') {
                this.generator = bfsGenerator(this.graph, startNodeId);
            } else if (this.currentAlgo === 'dfs') {
                this.generator = dfsGenerator(this.graph, startNodeId);
            } else if (this.currentAlgo === 'dijkstra') {
                this.generator = dijkstraGenerator(this.graph, startNodeId, targetNodeId);
            } else if (this.currentAlgo === 'bellmanford') {
                this.generator = bellmanfordGenerator(this.graph, startNodeId, targetNodeId);
            } else if (this.currentAlgo === 'kruskal') {
                this.generator = kruskalGenerator(this.graph);
            } else if (this.currentAlgo === 'nqueen') {
                this.generator = nQueenGenerator(8); // Default N=8
            }
        }

        this.loop();
    }

    pause() {
        this.isPlaying = false;
        document.getElementById('playBtn').innerHTML = '<i class="bi bi-play-fill"></i> Start';
    }

    reset() {
        this.stop();
        this.loadAlgorithm(this.currentAlgo);
        // Clear logs
        document.getElementById('step-description').innerText = 'Click Start to begin...';
        document.getElementById('pseudocode-display').innerHTML = `<pre class="mb-0 text-white">${ALGO_INFO[this.currentAlgo].pseudocode}</pre>`;
    }

    stop() {
        this.pause();
        this.generator = null;
    }

    async loop() {
        if (!this.isPlaying || !this.generator) return;

        const next = this.generator.next();

        if (next.done) {
            this.isPlaying = false;
            document.getElementById('playBtn').innerHTML = '<i class="bi bi-play-fill"></i> Start';
            return;
        }

        this.state = next.value;

        if (this.currentAlgo === 'nqueen') {
            this.gridEngine.draw(this.state);
        } else {
            this.engine.drawGraph(this.graph, this.state);
        }

        if (this.state.log) {
            // Updated: prominent banner
            document.getElementById('step-description').innerText = this.state.log;

            // Also keep log history
            const logPanel = document.getElementById('pseudocode-display');
            const logEntry = document.createElement('div');
            logEntry.className = 'text-muted small border-bottom border-dark py-1';
            logEntry.innerText = `> ${this.state.log}`;
            logPanel.prepend(logEntry);
        }

        setTimeout(() => {
            if (this.isPlaying) this.loop();
        }, this.speed);
    }
}

// Global App Instance
window.app = new App();
