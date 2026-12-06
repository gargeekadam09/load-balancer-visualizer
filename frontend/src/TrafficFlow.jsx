
function TrafficFlow({ metrics, connected }) {
    const request = metrics.latestRequest;

    const positions = [150, 450, 750];

    const routes = {
        'Server-01': 'M450 55 V95 V145 V175 H150 V210',
        'Server-02': 'M450 55 V210',
        'Server-03': 'M450 55 V95 V145 V175 H750 V210'
    };

    const activeServer = connected && request?.success
        ? request.server
        : null;

    const requestPath = request?.success
        ? routes[request.server]
        : 'M450 55 V95';

    return (
        <section className="traffic-panel">

            <div className="section-header">
                <h2>Live Request Routing</h2>
                <span>Round Robin · NGINX</span>
            </div>

            <svg
                className="traffic-diagram"
                viewBox="0 0 900 315"
                role="img"
                aria-label="Live backend request routing"
            >
                {/* Incoming HTTP traffic */}
                <rect
                    x="350" y="5"
                    width="200" height="50"
                    rx="10"
                    fill="#17283c"
                    stroke="#475569"
                />

                <text x="450" y="26" className="node-title">
                    Incoming Traffic
                </text>

                <text x="450" y="43" className="node-subtitle">
                    {metrics.requestsPerSecond} successful req/s
                </text>

                {/* Connection to NGINX */}
                <path
                    d="M450 55 V95"
                    className="route-line highlighted"
                />

                {/* Backend connections */}
                {metrics.servers.map((backend, index) => (
                    <path
                        key={backend.id}
                        d={`M450 145 V175 H${positions[index]} V210`}
                        className={`route-line ${
                            backend.status === 'offline'
                                ? 'route-offline'
                                : activeServer === backend.id
                                    ? 'highlighted'
                                    : ''
                        }`}
                    />
                ))}

                {/* NGINX load balancer */}
                <rect
                    x="320" y="95"
                    width="260" height="50"
                    rx="10"
                    fill="#10354a"
                    stroke="#38bdf8"
                />

                <text x="450" y="116" className="node-title">
                    NGINX LOAD BALANCER
                </text>

                <text x="450" y="134" className="node-subtitle">
                    Port 8080 · Round Robin
                </text>

                {/* Backend server nodes */}
                {metrics.servers.map((backend, index) => {
                    const x = positions[index];
                    const online = backend.status === 'online';
                    const offline = backend.status === 'offline';
                    const active = activeServer === backend.id;

                    const statusColor = online
                        ? '#4ade80'
                        : offline
                            ? '#f87171'
                            : '#fbbf24';

                    return (
                        <g key={backend.id}>

                            <rect
                                x={x - 115}
                                y="210"
                                width="230"
                                height="95"
                                rx="12"
                                fill={
                                    online
                                        ? '#10241f'
                                        : offline
                                            ? '#301820'
                                            : '#172033'
                                }
                                stroke={statusColor}
                                strokeWidth={active ? 2.5 : 1}
                            />

                            <text
                                x={x}
                                y="236"
                                className="node-title"
                            >
                                {backend.id}
                            </text>

                            <text
                                x={x}
                                y="257"
                                fill={statusColor}
                                textAnchor="middle"
                                fontSize="12"
                            >
                                ● {backend.status.toUpperCase()}
                            </text>

                            <text
                                x={x}
                                y="284"
                                className="node-subtitle"
                            >
                                {backend.requests.toLocaleString()} requests
                            </text>

                        </g>
                    );
                })}

                {/* Animate the latest observed request */}
                {connected && request && requestPath && (
                    <circle
                        key={`${request.id}-${request.timestamp}`}
                        r="5"
                        fill={request.success ? '#67e8f9' : '#f87171'}
                        className="request-packet"
                    >
                        <animateMotion
                            path={requestPath}
                            dur="0.45s"
                            begin="0s"
                            repeatCount="1"
                            fill="freeze"
                        />

                        <animate
                            attributeName="opacity"
                            values="1;1;0"
                            keyTimes="0;0.8;1"
                            dur="0.45s"
                            fill="freeze"
                        />
                    </circle>
                )}

            </svg>

            <div className="latest-request">
                {!connected ? (
                    <span>Disconnected — last received data</span>
                ) : request ? (
                    <span className={
                        request.success
                            ? 'request-success'
                            : 'request-failed'
                    }>
                        {request.success
                            ? `✓ Request #${request.id} → ${request.server} | ${request.responseTime.toFixed(2)} ms`
                            : `✕ Request #${request.id} failed | ${request.error}`
                        }
                    </span>
                ) : (
                    <span>Waiting for requests...</span>
                )}
            </div>

        </section>
    );
}

export default TrafficFlow;
