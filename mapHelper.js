/**
 * ArenaIntel & ArenaCompanion - Map Helper & Pathfinding Module
 * Coordinates routing paths and density heatmap visualization on the SVG stadium canvas.
 */

// Node registry with absolute SVG viewbox coordinates (800x600 layout)
const NODES = {
  // Gates
  "zone-gate-a": { x: 400, y: 60, name: "Gate A (North Ingress)" },
  "zone-gate-b": { x: 728, y: 300, name: "Gate B (East Ingress)" },
  "zone-gate-c": { x: 400, y: 540, name: "Gate C (South Ingress)" },
  "zone-gate-d": { x: 72, y: 300, name: "Gate D (West Ingress)" },
  
  // Ramps & Stairs
  "node-ramp-nw": { x: 200, y: 150, name: "Ramp NW (Wheelchair Accessible)" },
  "node-ramp-se": { x: 600, y: 450, name: "Ramp SE (Wheelchair Accessible)" },
  "node-stairs-c": { x: 320, y: 460, name: "Stairs Gate C (Steep Steps)" },
  
  // Amenities
  "node-restroom-north": { x: 300, y: 100, name: "Restroom (North Concourse)" },
  "node-restroom-south": { x: 500, y: 500, name: "Restroom (South Concourse)" },
  "node-dining-east": { x: 630, y: 200, name: "Food Court (East)" },
  "node-dining-west": { x: 170, y: 400, name: "Eco Cafe (West)" },
  
  // Seats
  "node-seat-112": { x: 520, y: 220, name: "Seat Section 112" },
  "node-seat-204": { x: 240, y: 250, name: "Seat Section 204 (Level 2)" },
  
  // Transit Hub
  "node-transit-hub": { x: 740, y: 420, name: "Transit Center (Metro/Bus)" }
};

// Graph edges representing path segments. Each edge has a weight (distance)
// and tags (e.g. requiresStairs: true/false)
const EDGES = [
  // North connections
  { from: "zone-gate-a", to: "node-restroom-north", weight: 120, requiresStairs: false },
  { from: "node-restroom-north", to: "node-ramp-nw", weight: 130, requiresStairs: false },
  { from: "node-restroom-north", to: "node-seat-112", weight: 250, requiresStairs: true }, // High stairs access

  // West side connections
  { from: "zone-gate-d", to: "node-ramp-nw", weight: 190, requiresStairs: false },
  { from: "zone-gate-d", to: "node-dining-west", weight: 140, requiresStairs: false },
  { from: "node-dining-west", to: "node-seat-204", weight: 170, requiresStairs: true }, // Stairs directly up
  { from: "node-ramp-nw", to: "node-seat-204", weight: 110, requiresStairs: false }, // Smooth ramp to Level 2
  
  // South side connections
  { from: "zone-gate-c", to: "node-stairs-c", weight: 100, requiresStairs: true }, // Steep steps from Gate C
  { from: "zone-gate-c", to: "node-ramp-se", weight: 220, requiresStairs: false }, // Wheelchair-friendly route
  { from: "node-stairs-c", to: "node-restroom-south", weight: 180, requiresStairs: false },
  
  // East side connections
  { from: "zone-gate-b", to: "node-dining-east", weight: 130, requiresStairs: false },
  { from: "zone-gate-b", to: "node-transit-hub", weight: 150, requiresStairs: false },
  { from: "node-dining-east", to: "node-seat-112", weight: 120, requiresStairs: false },
  { from: "node-ramp-se", to: "node-restroom-south", weight: 120, requiresStairs: false },
  { from: "node-restroom-south", to: "node-transit-hub", weight: 260, requiresStairs: false },
  
  // Cross-corridor safety lanes (connecting sectors)
  { from: "node-seat-112", to: "node-ramp-se", weight: 240, requiresStairs: false },
  { from: "node-dining-west", to: "node-stairs-c", weight: 160, requiresStairs: false },
  { from: "node-ramp-nw", to: "node-dining-west", weight: 260, requiresStairs: false }
];

export class MapHelper {
  constructor(svgElementId) {
    this.svg = document.getElementById(svgElementId);
    this.routeLine = document.getElementById("route-line-dynamic");
  }

  // Dijkstra Shortest Path implementation
  findShortestPath(startNode, endNode, wheelchairOnly = false) {
    if (!NODES[startNode] || !NODES[endNode]) return null;

    // Filter out edges that require stairs if accessibility mode is toggled on
    const activeEdges = EDGES.filter(edge => {
      if (wheelchairOnly && edge.requiresStairs) {
        return false;
      }
      return true;
    });

    // Dijkstra's solver tables
    const distances = {};
    const previous = {};
    const queue = new Set();

    for (let node in NODES) {
      distances[node] = Infinity;
      previous[node] = null;
      queue.add(node);
    }
    distances[startNode] = 0;

    while (queue.size > 0) {
      // Get closest node in queue
      let minNode = null;
      for (let node of queue) {
        if (minNode === null || distances[node] < distances[minNode]) {
          minNode = node;
        }
      }

      if (distances[minNode] === Infinity) break;
      if (minNode === endNode) break;

      queue.delete(minNode);

      // Find neighbors from active edges
      const neighbors = activeEdges.filter(e => e.from === minNode || e.to === minNode);
      for (let edge of neighbors) {
        const neighbor = edge.from === minNode ? edge.to : edge.from;
        if (!queue.has(neighbor)) continue;

        const alt = distances[minNode] + edge.weight;
        if (alt < distances[neighbor]) {
          distances[neighbor] = alt;
          previous[neighbor] = minNode;
        }
      }
    }

    // Backtrack path
    const path = [];
    let current = endNode;
    while (current !== null) {
      path.unshift(current);
      current = previous[current];
    }

    if (path.length > 0 && path[0] === startNode) {
      return path;
    }
    return null; // Route unavailable due to filtering
  }

  // Renders the path finding line visually on the stadium SVG
  drawPathRoute(pathNodes) {
    if (!pathNodes || pathNodes.length < 2) {
      this.routeLine.setAttribute("d", "");
      return;
    }

    // Build the SVG path string: smooth cubic curves between points
    let pathString = "";
    pathNodes.forEach((nodeKey, index) => {
      const coord = NODES[nodeKey];
      if (index === 0) {
        pathString += `M ${coord.x} ${coord.y}`;
      } else {
        const prevCoord = NODES[pathNodes[index - 1]];
        // Draw standard line
        pathString += ` L ${coord.x} ${coord.y}`;
      }
    });

    // Update the stroke properties
    this.routeLine.setAttribute("d", pathString);
    
    // Trigger stroke animation reset
    this.routeLine.style.strokeDasharray = "12";
    this.routeLine.style.strokeDashoffset = "0";
    
    // Smooth scroll/focus on path (optional, let's keep visual static and simple)
  }

  // Clear path route line
  clearPath() {
    if (this.routeLine) {
      this.routeLine.setAttribute("d", "");
    }
  }

  // Update gate heatmap opacity and color based on queue congestion metrics
  updateGateHeatmap(gateDensities) {
    // gateDensities = { 'gate-a': 0.1, 'gate-b': 0.4, 'gate-c': 0.85, 'gate-d': 0.2 }
    Object.entries(gateDensities).forEach(([gateId, density]) => {
      const el = document.getElementById(`zone-${gateId}`);
      if (!el) return;

      let color = "var(--primary)"; // Emerald green (Low)
      let opacity = 0.4;
      
      if (density > 0.75) {
        color = "var(--danger)"; // Bright Red (Heavy)
        opacity = 0.9;
        el.setAttribute("filter", "url(#neon-glow-green)");
      } else if (density > 0.4) {
        color = "var(--accent)"; // Yellow Gold (Moderate)
        opacity = 0.7;
        el.removeAttribute("filter");
      } else {
        el.removeAttribute("filter");
      }

      el.style.stroke = color;
      el.style.opacity = opacity;
    });
  }
}
export { NODES };
