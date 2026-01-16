export function* dfsGenerator(graph, startNodeId = 0) {
    const stack = [startNodeId];
    const visited = new Set();

    // Initial State
    yield {
        visited: new Set(visited),
        queue: [...stack], // We reuse 'queue' property for visualizer to show stack
        currentNode: null,
        log: `Started DFS at Node ${graph.nodes.find(n => n.id === startNodeId)?.label}`
    };

    while (stack.length > 0) {
        const currentNode = stack.pop();

        if (!visited.has(currentNode)) {
            visited.add(currentNode);

            yield {
                visited: new Set(visited),
                queue: [...stack],
                currentNode: currentNode,
                log: `Visiting Node ${graph.nodes.find(n => n.id === currentNode)?.label}. Marking as visited.`
            };

            const neighbors = graph.getNeighbors(currentNode);
            // Reverse to process in natural order when popping
            for (let i = neighbors.length - 1; i >= 0; i--) {
                const neighbor = neighbors[i].node;
                if (!visited.has(neighbor)) {
                    stack.push(neighbor);
                }
            }

            yield {
                visited: new Set(visited),
                queue: [...stack],
                currentNode: currentNode,
                log: `Added unvisited neighbors to stack`
            };
        }
    }

    const traversalPath = [...visited].map(id => graph.nodes.find(n => n.id === id)?.label).join(' -> ');

    yield {
        visited: new Set(visited),
        queue: [],
        currentNode: null,
        log: `DFS Traversal Completed. Order: ${traversalPath}`
    };
}
