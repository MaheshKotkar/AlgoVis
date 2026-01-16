export class Graph {
    constructor(isDirected = false, isWeighted = false) {
        this.adjacencyList = new Map();
        this.nodes = []; // Array of {id, x, y, label}
        this.isDirected = isDirected;
        this.isWeighted = isWeighted;
    }

    addNode(id, x, y, label = null) {
        if (!this.adjacencyList.has(id)) {
            this.adjacencyList.set(id, []);
            this.nodes.push({ id, x, y, label: label || id });
        }
    }

    addEdge(source, destination, weight = 1) {
        if (!this.adjacencyList.has(source) || !this.adjacencyList.has(destination)) {
            throw new Error('Source or Destination node does not exist');
        }

        this.adjacencyList.get(source).push({ node: destination, weight });

        if (!this.isDirected) {
            this.adjacencyList.get(destination).push({ node: source, weight });
        }
    }

    getNeighbors(id) {
        return this.adjacencyList.get(id) || [];
    }

    reset() {
        this.adjacencyList.clear();
        this.nodes = [];
    }

    // Helper to generate a random connected graph for demo
    generateRandomGraph(numNodes, width, height) {
        this.reset();
        // Use percentage based padding to keep graph centered and visible
        const pX = width * 0.15;
        const pY = height * 0.15;
        const safeWidth = width - 2 * pX;
        const safeHeight = height - 2 * pY;

        const minDistance = 80; // Minimum distance between nodes to prevent overlap

        // Random Nodes
        for (let i = 0; i < numNodes; i++) {
            let x, y, validPosition;
            let attempts = 0;
            const maxAttempts = 100;

            do {
                validPosition = true;
                x = Math.floor(Math.random() * safeWidth) + pX;
                y = Math.floor(Math.random() * safeHeight) + pY;

                // Check distance against all existing nodes
                for (const node of this.nodes) {
                    const dist = Math.hypot(node.x - x, node.y - y);
                    if (dist < minDistance) {
                        validPosition = false;
                        break;
                    }
                }
                attempts++;
            } while (!validPosition && attempts < maxAttempts);

            this.addNode(i, x, y, String.fromCharCode(65 + i)); // A, B, C...
        }

        // Random Edges (ensure connectivity roughly)
        // Connect each node to at least one other node to avoid isolated nodes initially
        for (let i = 1; i < numNodes; i++) {
            // Connect to a previous node to ensure subgraph connectivity
            const target = Math.floor(Math.random() * i);
            this.addEdge(i, target, Math.floor(Math.random() * 10) + 1);
        }

        // Add some random extra edges
        for (let i = 0; i < numNodes; i++) {
            if (Math.random() > 0.6) {
                const target = Math.floor(Math.random() * numNodes);
                if (target !== i) {
                    // check existence
                    const existing = this.adjacencyList.get(i).find(n => n.node === target);
                    if (!existing) {
                        this.addEdge(i, target, Math.floor(Math.random() * 10) + 1);
                    }
                }
            }
        }
    }
}
