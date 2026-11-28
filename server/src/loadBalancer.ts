import * as http from "http";
import httpProxy from "http-proxy";

const LB_PORT = parseInt(process.env.LB_PORT ?? "4000", 10);
const LB_STRATEGY = process.env.LB_STRATEGY ?? "round_robin";
const HEALTH_CHECK_INTERVAL_MS = parseInt(process.env.HEALTH_CHECK_INTERVAL_MS ?? "10000", 10);
const HEALTH_CHECK_TIMEOUT = 2000;

interface ApiNode {
    host: string;
    port: number;
    weight: number;
    status: "healthy" | "degraded" | "unreachable";
    activeConnections: number;
    lastCheck: Date;
}

const nodes: ApiNode[] = [
    { host: "localhost", port: 4001, weight: 1, status: "unreachable", activeConnections: 0, lastCheck: new Date() },
    { host: "localhost", port: 4002, weight: 1, status: "unreachable", activeConnections: 0, lastCheck: new Date() },
    { host: "localhost", port: 4003, weight: 1, status: "unreachable", activeConnections: 0, lastCheck: new Date() },
];

let rrIndex = 0;

const getHealthyNodes = (): ApiNode[] => nodes.filter((n) => n.status !== "unreachable");

const checkNode = (node: ApiNode): Promise<void> => {
    return new Promise((resolve) => {
        const start = Date.now();
        let done = false;
        const req = http.get(
            { host: node.host, port: node.port, path: "/api/v1/health", timeout: HEALTH_CHECK_TIMEOUT },
            (res) => {
                res.resume();
                if (done) return;
                done = true;
                const latency = Date.now() - start;
                node.lastCheck = new Date();
                if (res.statusCode === 200) {
                    node.status = latency > HEALTH_CHECK_TIMEOUT / 2 ? "degraded" : "healthy";
                } else {
                    node.status = "unreachable";
                }
                resolve();
            }
        );
        req.on("error", () => {
            if (done) return;
            done = true;
            node.status = "unreachable";
            node.lastCheck = new Date();
            resolve();
        });
        req.on("timeout", () => {
            if (done) return;
            done = true;
            node.status = "unreachable";
            node.lastCheck = new Date();
            req.destroy();
            resolve();
        });
    });
};

const runHealthChecks = async (): Promise<void> => {
    await Promise.all(nodes.map((n) => checkNode(n)));
    const summary = nodes.map((n) => `${n.port}=${n.status}`).join(" | ");
    console.log(`[LB] ${new Date().toISOString()} ${summary}`);
};

const selectNode = (ip: string): ApiNode | null => {
    const healthy = getHealthyNodes();
    if (healthy.length === 0) return null;

    switch (LB_STRATEGY) {
        case "weighted": {
            const pool: ApiNode[] = [];
            healthy.forEach((n) => { for (let i = 0; i < n.weight; i++) pool.push(n); });
            return pool[Math.floor(Math.random() * pool.length)];
        }
        case "least_connections": {
            return healthy.reduce((min, n) => n.activeConnections < min.activeConnections ? n : min);
        }
        case "ip_hash": {
            const hash = ip.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
            return healthy[hash % healthy.length];
        }
        case "round_robin":
        default: {
            const node = healthy[rrIndex % healthy.length];
            rrIndex = (rrIndex + 1) % healthy.length;
            return node;
        }
    }
};

const proxy = httpProxy.createProxyServer({});

proxy.on("error", (err, _req, res) => {
    console.error("[LB] Proxy error:", err.message);
    if (res instanceof http.ServerResponse) {
        res.writeHead(502).end(JSON.stringify({ success: false, message: "Bad gateway" }));
    }
});

const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === "/api/health/api") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
            success: true,
            data: {
                strategy: LB_STRATEGY,
                rrIndex,
                nodes: nodes.map((n) => ({
                    host: n.host,
                    port: n.port,
                    weight: n.weight,
                    status: n.status,
                    activeConnections: n.activeConnections,
                    lastCheck: n.lastCheck,
                })),
            },
        }));
        return;
    }

    const node = selectNode(req.socket.remoteAddress ?? "");
    if (!node) {
        res.writeHead(503).end(JSON.stringify({ success: false, message: "No healthy API servers available" }));
        return;
    }

    node.activeConnections++;
    res.on("finish", () => { node.activeConnections = Math.max(0, node.activeConnections - 1); });

    proxy.web(req, res, { target: `http://${node.host}:${node.port}` });
});


runHealthChecks().then(() => {
    server.listen(LB_PORT, () => {
        console.log(`[LB] Load balancer running on port ${LB_PORT} — strategy: ${LB_STRATEGY}`);
        console.log(`[LB] API nodes: ${nodes.map((n) => n.port).join(", ")}`);
    });
});

setInterval(runHealthChecks, HEALTH_CHECK_INTERVAL_MS);