export function* bellmanfordGenerator(graph, startNodeId = 0, targetNodeId = null) {
    const distances = {};
    const previous = {};
    const V = graph.nodes.length;
    const allEdges = [];

    // Flatten edges for easier iteration
    graph.nodes.forEach(node => {
        distances[node.id] = Infinity;
        previous[node.id] = null;
        graph.getNeighbors(node.id).forEach(edge => {
            allEdges.push({ u: node.id, v: edge.node, weight: edge.weight });
        });
    });

    distances[startNodeId] = 0;

    yield {
        visited: new Set(),
        queue: [],
        currentNode: null,
        distances: { ...distances },
        log: `Initialized Bellman-Ford. Start Node: ${graph.nodes.find(n => n.id === startNodeId)?.label}`
    };

    // Relax all edges V-1 times
    for (let i = 1; i <= V - 1; i++) {
        let changes = false;

        yield {
            visited: new Set(),
            queue: [],
            currentNode: null,
            distances: { ...distances },
            log: `Iteration ${i} of ${V - 1}: Relaxing all edges...`
        };

        for (const edge of allEdges) {
            const { u, v, weight } = edge;

            // Visualizing the check
            yield {
                visited: new Set(),
                queue: [],
                currentNode: u,
                currentEdge: { u, v },
                distances: { ...distances },
                log: `Checking edge ${graph.nodes.find(n => n.id === u).label} -> ${graph.nodes.find(n => n.id === v).label} (Weight: ${weight})`
            };

            if (distances[u] !== Infinity && distances[u] + weight < distances[v]) {
                distances[v] = distances[u] + weight;
                previous[v] = u;
                changes = true;

                yield {
                    visited: new Set(),
                    queue: [],
                    currentNode: v,
                    currentEdge: { u, v },
                    distances: { ...distances },
                    log: `Updated distance to ${graph.nodes.find(n => n.id === v).label}: ${distances[v]}`
                };
            }
        }

        // Optimization: If no changes in an iteration, we can stop early
        if (!changes) {
            yield {
                visited: new Set(),
                queue: [],
                currentNode: null,
                distances: { ...distances },
                log: `No changes in iteration ${i}. Optimization: Stopping early.`
            };
            break;
        }
    }

    // Reconstruct Path to Target
    const finalTarget = targetNodeId !== null ? targetNodeId : graph.nodes[graph.nodes.length - 1].id;

    let curr = finalTarget;
    const pathStack = [];
    if (distances[finalTarget] !== Infinity) {
        while (curr !== undefined && curr !== null) {
            pathStack.push(curr);
            curr = previous[curr];
        }
    }
    const finalPath = pathStack.reverse();
    const pathLabels = finalPath.map(id => graph.nodes.find(n => n.id === id)?.label || id).join(' -> ');

    yield {
        visited: new Set(),
        queue: [],
        currentNode: null,
        distances: { ...distances },
        path: finalPath,
        log: `Bellman-Ford Completed. Shortest Path from ${graph.nodes.find(n => n.id === startNodeId)?.label} to ${graph.nodes.find(n => n.id === finalTarget)?.label}: ${pathLabels} (Cost: ${distances[finalTarget]})`
    };
}
