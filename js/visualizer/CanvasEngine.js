export class CanvasEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        window.addEventListener('resize', () => this.resize());

        // Config
        this.nodeRadius = 25; // Slightly larger for text
        this.colors = {
            default: '#94a3b8',
            highlight: '#6366f1', // Primary (Active Node)
            visited: '#ec4899',   // Visited
            visiting: '#fbbf24',  // Neighbor/Queue
            finalPath: '#34d399', // Result Path
            text: '#ffffff',
            edge: 'rgba(255, 255, 255, 0.2)'
        };
        this.resize();
    }

    resize() {
        const parent = this.canvas.parentElement;
        this.canvas.width = parent.clientWidth;
        this.canvas.height = parent.clientHeight;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGraph(graph, state = {}) {
        this.clear();

        const isSameEdge = (u, v, edgeObj) => {
            if (!edgeObj) return false;
            return (edgeObj.u === u && edgeObj.v === v) || (edgeObj.u === v && edgeObj.v === u);
        };

        // 1. Draw Edges
        graph.nodes.forEach(node => {
            const neighbors = graph.getNeighbors(node.id);
            neighbors.forEach(neighborEdge => {
                const targetNode = graph.nodes.find(n => n.id === neighborEdge.node);
                if (targetNode) {
                    let color = this.colors.edge;
                    let width = 2;
                    let isTraversing = false;

                    // Highlight Active/MST/Path Edges
                    if (state.mst && state.mst.some(e => isSameEdge(node.id, targetNode.id, e))) {
                        color = this.colors.finalPath;
                        width = 4;
                    }
                    else if (state.currentEdge && isSameEdge(node.id, targetNode.id, state.currentEdge)) {
                        color = this.colors.visiting;
                        width = 4;
                        isTraversing = true;
                    }
                    // For Path reconstruction visualization
                    else if (state.path && state.path.includes(node.id) && state.path.includes(targetNode.id)) {
                        // Check if these two are actually connected in the path order? 
                        // Simplified: if both in path, color it (approximate for now)
                        // Better: Pre-calculate path edges in generator
                    }

                    this.drawEdge(node, targetNode, neighborEdge.weight, graph.isWeighted, color, width, isTraversing);
                }
            });
        });

        // 2. Draw Nodes
        graph.nodes.forEach(node => {
            let color = this.colors.default;
            let ringColor = null;

            // State coloring priority
            if (state.currentNode === node.id) {
                color = this.colors.highlight; // Blue
                ringColor = 'rgba(99, 102, 241, 0.4)'; // Glow
            } else if (state.path && state.path.includes(node.id)) {
                color = this.colors.finalPath; // Green
            } else if (state.visited && state.visited.has(node.id)) {
                color = this.colors.visited; // Pink
            } else if (state.queue && state.queue.includes(node.id)) {
                color = this.colors.visiting; // Yellow
            }

            // For Dijkstra/Prim: Show distance
            let subLabel = null;
            if (state.distances && state.distances[node.id] !== undefined) {
                const d = state.distances[node.id];
                subLabel = d === Infinity ? '∞' : d;
            }

            this.drawNode(node.x, node.y, node.label, color, ringColor, subLabel);
        });
    }

    drawNode(x, y, label, color, ringColor = null, subLabel = null) {
        // Outer Glow/Ring
        if (ringColor) {
            this.ctx.beginPath();
            this.ctx.arc(x, y, this.nodeRadius + 6, 0, 2 * Math.PI);
            this.ctx.fillStyle = ringColor;
            this.ctx.fill();
        }

        // Main Node
        this.ctx.beginPath();
        this.ctx.arc(x, y, this.nodeRadius, 0, 2 * Math.PI);
        this.ctx.fillStyle = color;
        this.ctx.fill();

        // Border
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        // Label
        this.ctx.fillStyle = this.colors.text;
        this.ctx.font = 'bold 16px Outfit';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(label, x, y);

        // Sub-label (Distance)
        if (subLabel !== null) {
            this.ctx.fillStyle = '#fbbf24'; // Yellow text for distance
            this.ctx.font = 'bold 14px monospace';
            // Draw background for text readability
            const metrics = this.ctx.measureText(`d:${subLabel}`);
            this.ctx.fillRect(x - metrics.width / 2 - 2, y + this.nodeRadius + 2, metrics.width + 4, 16);
            this.ctx.fillStyle = '#0f172a';
            this.ctx.fillText(`d:${subLabel}`, x, y + this.nodeRadius + 10);
        }
    }

    drawEdge(node1, node2, weight, isWeighted, color, width, showArrow = false) {
        // Line
        this.ctx.beginPath();
        this.ctx.moveTo(node1.x, node1.y);
        this.ctx.lineTo(node2.x, node2.y);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.stroke();

        // Arrowhead (if active traversal or directed - here we use it for active highlighting)
        if (showArrow) {
            const angle = Math.atan2(node2.y - node1.y, node2.x - node1.x);
            const midX = (node1.x + node2.x) / 2;
            const midY = (node1.y + node2.y) / 2;

            this.ctx.save();
            this.ctx.translate(midX, midY);
            this.ctx.rotate(angle);
            this.ctx.beginPath();
            this.ctx.moveTo(0, 0);
            this.ctx.lineTo(-10, -5);
            this.ctx.lineTo(-10, 5);
            this.ctx.fillStyle = color;
            this.ctx.fill();
            this.ctx.restore();
        }

        // Weight Label
        if (isWeighted) {
            const midX = (node1.x + node2.x) / 2;
            const midY = (node1.y + node2.y) / 2;

            // Background for weight
            this.ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            this.ctx.beginPath();
            this.ctx.arc(midX, midY, 12, 0, 2 * Math.PI);
            this.ctx.fill();

            // Text
            this.ctx.fillStyle = '#cbd5e1';
            this.ctx.font = 'bold 11px Outfit';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(weight, midX, midY);
        }
    }
}
