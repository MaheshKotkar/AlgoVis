import { PriorityQueue } from '../data-structures/PriorityQueue.js';

export function* dijkstraGenerator(graph, startNodeId = 0, targetNodeId = null) {
    const distances = {};
    const previous = {};
    const pq = new PriorityQueue();
    const visited = new Set();
    // const path = []; 

    // Init
    graph.nodes.forEach(node => {
        distances[node.id] = Infinity;
        previous[node.id] = null;
    });

    distances[startNodeId] = 0;
    pq.enqueue(startNodeId, 0);

    yield {
        visited: new Set(visited),
        queue: pq.values.map(v => v.val),
        currentNode: null,
        log: `Initialized Dijkstra. Start Node: ${graph.nodes.find(n => n.id === startNodeId)?.label}`
    };

    while (!pq.isEmpty()) {
        const { val: currentNodeId, priority: currentDist } = pq.dequeue();

        if (visited.has(currentNodeId)) continue;
        visited.add(currentNodeId);

        yield {
            visited: new Set(visited),
            queue: pq.values.map(v => v.val),
            currentNode: currentNodeId,
            distances: { ...distances }, // Export current distances
            log: `Processing Node ${graph.nodes.find(n => n.id === currentNodeId)?.label}. Current Distance: ${currentDist}`
        };

        const neighbors = graph.getNeighbors(currentNodeId);

        for (const edge of neighbors) {
            const neighborNode = edge.node;
            const weight = edge.weight;
            const newDist = currentDist + weight;

            if (newDist < distances[neighborNode]) {
                distances[neighborNode] = newDist;
                previous[neighborNode] = currentNodeId;
                pq.enqueue(neighborNode, newDist);

                yield {
                    visited: new Set(visited),
                    queue: pq.values.map(v => v.val),
                    currentNode: currentNodeId,
                    currentEdge: { u: currentNodeId, v: neighborNode },
                    distances: { ...distances },
                    log: `Relaxing edge ${graph.nodes.find(n => n.id === currentNodeId)?.label}-${graph.nodes.find(n => n.id === neighborNode)?.label}. Updating dist from ${distances[neighborNode] === newDist ? Infinity : distances[neighborNode]} to ${newDist}.`
                };
            }
        }
    }

    // Reconstruct Path to Target
    // If targetNodeId is null, defaut to last
    const finalTarget = targetNodeId !== null ? targetNodeId : [...visited].pop();

    let curr = finalTarget;
    const pathStack = [];
    if (distances[finalTarget] !== Infinity) {
        while (curr !== undefined && curr !== null) {
            pathStack.push(curr);
            curr = previous[curr];
        }
    }
    const finalPath = pathStack.reverse();

    // Convert IDs to Labels
    const pathLabels = finalPath.map(id => graph.nodes.find(n => n.id === id)?.label || id).join(' -> ');

    yield {
        visited: new Set(visited),
        queue: [],
        currentNode: null,
        path: finalPath, // Highlight this path
        log: `Dijkstra Completed. Shortest Path from ${graph.nodes.find(n => n.id === startNodeId)?.label} to ${graph.nodes.find(n => n.id === finalTarget)?.label}: ${pathLabels} (Cost: ${distances[finalTarget]})`
    };
}
