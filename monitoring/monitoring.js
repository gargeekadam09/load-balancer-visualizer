const registerFaultControls = require('./fault-control');
const express = require('express');
const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const { performance } = require('node:perf_hooks');

const app = express();
const server = http.createServer(app);
registerFaultControls(app);
const wss = new WebSocketServer({ server });

const PORT = 4000;
const NGINX_URL = 'http://127.0.0.1:8080/';

const servers = [
    { id: 'Server-01', port: 3000, status: 'checking', requests: 0 },
    { id: 'Server-02', port: 3001, status: 'checking', requests: 0 },
    { id: 'Server-03', port: 3002, status: 'checking', requests: 0 }
];

const metrics = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    totalResponseTime: 0,
    lastResponseTime: 0,
    latestRequest: null
};

let successfulTimestamps = [];

// Prepare metrics for the dashboard
function getMetrics() {
    const now = Date.now();

    successfulTimestamps = successfulTimestamps.filter(
        time => now - time < 5000
    );

    return {
        ...metrics,
        requestsPerSecond: successfulTimestamps.length / 5,
        averageResponseTime: metrics.totalRequests
            ? metrics.totalResponseTime / metrics.totalRequests
            : 0,
        successRate: metrics.totalRequests
            ? (metrics.successfulRequests / metrics.totalRequests) * 100
            : 0,
        activeServers: servers.filter(s => s.status === 'online').length,
        servers
    };
}

// Send live data to connected WebSocket clients
function broadcast() {
    const data = JSON.stringify(getMetrics());

    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(data);
        }
    });
}

// Generate real HTTP traffic through NGINX
async function generateRequest() {
    const start = performance.now();

    let serverId = null;
    let success = false;
    let error = null;

    try {
        const response = await fetch(NGINX_URL, {
            signal: AbortSignal.timeout(3000)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        const backend = servers.find(s => s.id === data.server);

        if (!backend) {
            throw new Error('Unknown backend server');
        }

        serverId = data.server;
        backend.requests++;
        metrics.successfulRequests++;
        successfulTimestamps.push(Date.now());

        success = true;
    } catch (err) {
        metrics.failedRequests++;
        error = err.message;
    }

    const duration = performance.now() - start;

    metrics.totalRequests++;
    metrics.lastResponseTime = duration;
    metrics.totalResponseTime += duration;

    metrics.latestRequest = {
        id: metrics.totalRequests,
        server: serverId,
        success,
        error,
        responseTime: duration,
        timestamp: new Date().toISOString()
    };

    console.log(
        success
            ? `SUCCESS | ${serverId} | ${duration.toFixed(2)} ms`
            : `FAILED | ${error}`
    );

    broadcast();

    setTimeout(generateRequest, 500);
}

// Check each backend independently
async function checkHealth() {
    await Promise.all(servers.map(async backend => {
        try {
            const response = await fetch(
                `http://127.0.0.1:${backend.port}/health`,
                { signal: AbortSignal.timeout(2000) }
            );

            backend.status = response.ok ? 'online' : 'offline';
        } catch {
            backend.status = 'offline';
        }
    }));

    broadcast();

    setTimeout(checkHealth, 2000);
}

// REST API for monitoring statistics
app.get('/metrics', (req, res) => {
    res.json(getMetrics());
});

// Send initial metrics when a dashboard connects
wss.on('connection', client => {
    console.log('Dashboard connected');
    client.send(JSON.stringify(getMetrics()));
});

// Start the monitoring service
server.listen(PORT, '127.0.0.1', () => {
    console.log(`Monitoring service running on port ${PORT}`);

    generateRequest();
    checkHealth();
});
