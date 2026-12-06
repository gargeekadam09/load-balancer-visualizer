import FaultControl, { SystemEvents } from './FaultControl';
import { createEventTracker } from './systemEvents';
import PerformanceCharts from './PerformanceCharts';
import TrafficFlow from './TrafficFlow';

import { useState, useEffect } from 'react';
import './App.css';

function MetricCard({ title, value, color }) {
    return (
        <div className="metric-card">
            <p className="metric-label">{title}</p>
            <h2 style={{ color }}>{value}</h2>
        </div>
    );
}

function App() {
    const [metrics, setMetrics] = useState(null);
    const [connected, setConnected] = useState(false);
    const [history, setHistory] = useState([]);
    const [events, setEvents] = useState([]);

    useEffect(() => {
        const trackEvents = createEventTracker();
        const socket = new WebSocket(
            'ws://127.0.0.1:4000'
        );

        socket.onopen = () => setConnected(true);

        socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    setMetrics(data);

    const updatedEvents = trackEvents(data);

if (updatedEvents) {
    setEvents(updatedEvents);
}

    if (data.latestRequest) {
        setHistory(previous => {
            const request = data.latestRequest;
            const last = previous[previous.length - 1];

            if (
                last?.id === request.id &&
                last?.timestamp === request.timestamp
            ) {
                return previous;
            }

            return [...previous, request].slice(-40);
        });
    }
};

        socket.onclose = () => setConnected(false);

        socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        return () => {
            socket.onclose = null;
            socket.onmessage = null;
            socket.onopen = null;
            socket.close();
        };
    }, []);

    return (
        <main className="dashboard">


<header className="dashboard-header">

    <h1>Load Balancer Visualizer</h1>

    <div className={`connection ${connected ? 'online' : 'offline'}`}>
        ● {connected ? 'LIVE CONNECTION' : 'DISCONNECTED'}
    </div>

</header>


            {metrics ? (
                <>
                    {!connected && (
                        <p>Disconnected — showing last received data.</p>
                    )}

                    <section className="metrics-grid">

                        <MetricCard
                            title="Total Requests"
                            value={metrics.totalRequests.toLocaleString()}
                            color="#f1f5f9"
                        />

                        <MetricCard
                            title="Success Rate"
                            value={`${metrics.successRate.toFixed(2)}%`}
                            color="#4ade80"
                        />

                        <MetricCard
                            title="Average Latency"
                            value={`${metrics.averageResponseTime.toFixed(2)} ms`}
                            color="#38bdf8"
                        />

                        <MetricCard
                            title="Successful Requests"
                            value={metrics.successfulRequests.toLocaleString()}
                            color="#4ade80"
                        />

                        <MetricCard
                            title="Failed Requests"
                            value={metrics.failedRequests.toLocaleString()}
                            color="#f87171"
                        />

                        <MetricCard
                            title="Throughput"
                            value={`${metrics.requestsPerSecond} req/s`}
                            color="#a78bfa"
                        />

                    </section>

                    <FaultControl
    metrics={metrics}
    connected={connected}
/>
                    <TrafficFlow
    metrics={metrics}
    connected={connected}
/>

<PerformanceCharts
    metrics={metrics}
    history={history}
    connected={connected}
/>

<SystemEvents
    events={events}
    connected={connected}
/>
                    <section className="infrastructure">

                        <div className="section-header">
                            <h2>Backend Infrastructure</h2>

                            <span>
                                {metrics.activeServers}/{metrics.servers.length} Servers Online
                            </span>
                        </div>

                        <div className="server-grid">

                            {metrics.servers.map(server => (
                                <div
                                    key={server.id}
                                    className={`server-card ${server.status}`}
                                >
                                    <h3>{server.id}</h3>

                                    <p className="server-status">
                                        ● {server.status.toUpperCase()}
                                    </p>

                                    <h2>
                                        {server.requests.toLocaleString()}
                                    </h2>

                                    <p className="subtitle">
                                        Requests Handled
                                    </p>

                                    <p className="server-port">
                                        Host Port: {server.port}
                                    </p>
                                </div>
                            ))}

                        </div>
                    </section>
                </>
            ) : (
                <p>Waiting for monitoring data...</p>
            )}

        </main>
    );
}

export default App;
