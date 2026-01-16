export function* bfsGenerator(graph, startNodeId = 0) {
    const queue = [startNodeId];
    const visited = new Set();
    visited.add(startNodeId);

    // Initial State
    yield {
        visited: new Set(visited),
        queue: [...queue],
        currentNode: null,
        log: `Started BFS at Node ${graph.nodes.find(n => n.id === startNodeId)?.label}`
    };

    while (queue.length > 0) {
        const currentNode = queue.shift();

        yield {
            visited: new Set(visited),
            queue: [...queue],
            currentNode: currentNode,
            log: `Processing Node ${graph.nodes.find(n => n.id === currentNode)?.label}. Checking its unvisited neighbors...`
        };

        const neighbors = graph.getNeighbors(currentNode);

        for (const edge of neighbors) {
            if (!visited.has(edge.node)) {
                visited.add(edge.node);
                queue.push(edge.node);

                yield {
                    visited: new Set(visited),
                    queue: [...queue],
                    currentNode: currentNode, // Still on current node processing neighbors
                    currentEdge: { u: currentNode, v: edge.node },
                    log: `Found unvisited neighbor ${graph.nodes.find(n => n.id === edge.node)?.label}. Added to Queue.`
                };
            }
        }
    }

    const traversalPath = [...visited].map(id => graph.nodes.find(n => n.id === id)?.label).join(' -> ');

    yield {
        visited: new Set(visited),
        queue: [],
        currentNode: null,
        log: `BFS Traversal Completed. Order: ${traversalPath}`
    };
}
