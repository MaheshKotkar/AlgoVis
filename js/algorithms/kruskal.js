import { DisjointSet } from '../data-structures/DisjointSet.js';

export function* kruskalGenerator(graph) {
    const edges = [];
    const mst = [];
    const visitedNodes = new Set();

    const seenEdges = new Set();

    graph.nodes.forEach(node => {
        const neighbors = graph.getNeighbors(node.id);
        neighbors.forEach(edge => {
            const u = node.id;
            const v = edge.node;
            const key = u < v ? `${u}-${v}` : `${v}-${u}`;

            if (!seenEdges.has(key)) {
                seenEdges.add(key);
                edges.push({ u, v, weight: edge.weight, key });
            }
        });
    });

    edges.sort((a, b) => a.weight - b.weight);

    yield {
        visited: new Set(),
        queue: [],
        currentNode: null,
        log: `Kruskal's: Found ${edges.length} edges. Sorted by weight. Starting MST construction...`
    };

    const ds = new DisjointSet(graph.nodes.length);
    let mstWeight = 0;

    for (const edge of edges) {
        yield {
            visited: new Set(),
            queue: [],
            currentNode: null,
            currentEdge: edge,
            mst: [...mst],
            log: `Checking edge between Node ${graph.nodes.find(n => n.id == edge.u).label} and Node ${graph.nodes.find(n => n.id == edge.v).label} (Weight: ${edge.weight}).`
        };

        if (ds.find(edge.u) !== ds.find(edge.v)) {
            ds.union(edge.u, edge.v);
            mst.push(edge);
            mstWeight += edge.weight;

            yield {
                visited: new Set(),
                queue: [],
                currentNode: null,
                currentEdge: null,
                mst: [...mst],
                log: `Nodes ${graph.nodes.find(n => n.id == edge.u).label} and ${graph.nodes.find(n => n.id == edge.v).label} are in different sets. Adding edge to MST.`
            };
        } else {
            yield {
                visited: new Set(),
                queue: [],
                currentNode: null,
                currentEdge: edge,
                mst: [...mst],
                log: `Edge between ${graph.nodes.find(n => n.id == edge.u).label} and ${graph.nodes.find(n => n.id == edge.v).label} creates a cycle. Skipped.`
            };
        }
    }

    const mstDesc = mst.map(e => `${graph.nodes.find(n => n.id == e.u).label}-${graph.nodes.find(n => n.id == e.v).label}`).join(', ');

    yield {
        visited: new Set(),
        queue: [],
        currentNode: null,
        mst: [...mst],
        log: `Kruskal's Completed. MST Edges: ${mstDesc} (Total Weight: ${mstWeight})`
    };
}
