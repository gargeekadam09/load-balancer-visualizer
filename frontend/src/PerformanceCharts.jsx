
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

const COLORS = ['#38bdf8', '#4ade80', '#a78bfa'];

function PerformanceCharts({ metrics, history, connected }) {

    const trafficData = metrics.servers.map(server => ({
        name: server.id,
        value: server.requests
    }));

    const tooltipStyle = {
        backgroundColor: '#111d2e',
        border: '1px solid #26384d',
        borderRadius: '8px',
        color: '#f1f5f9'
    };

    return (
        <section className="analytics-section">

            <div className="section-header">
                <h2>Performance Analytics</h2>
                <span>
                    {connected ? 'Live monitoring' : 'Disconnected — stale data'}
                </span>
            </div>

            <div className="analytics-grid">

                {/* Latency chart */}

                <div className="analytics-card">
                    <h3>Real-Time Response Latency</h3>

                    <p className="chart-description">
                        Last 40 observed requests · Milliseconds
                    </p>

                    <div className="chart-frame latency-chart">
    <ResponsiveContainer width="100%" height="100%">

                        <LineChart data={history}>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#26384d"
                            />

                            <XAxis
                                dataKey="id"
                                stroke="#94a3b8"
                                fontSize={11}
                            />

                            <YAxis
                                stroke="#94a3b8"
                                fontSize={11}
                                unit=" ms"
                            />

                            <Tooltip
                                contentStyle={tooltipStyle}
                                labelFormatter={id => `Request #${id}`}
                                formatter={value => [
                                    `${Number(value).toFixed(2)} ms`,
                                    'Response time'
                                ]}
                            />

                            <Line
                                type="linear"
                                dataKey="responseTime"
                                stroke="#38bdf8"
                                strokeWidth={2}
                                dot={false}
                                isAnimationActive={false}
                            />

                        </LineChart>

                    </ResponsiveContainer>
                    </div>
                </div>

                {/* Traffic distribution chart */}

                <div className="analytics-card">

                    <h3>Traffic Distribution</h3>

                    <p className="chart-description">
                        Successful requests by backend server
                    </p>

                    <div className="chart-frame distribution-chart">
    <ResponsiveContainer width="100%" height="100%">

                        <PieChart>

                            <Pie
                                data={trafficData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={37}
                                outerRadius={55}
                                paddingAngle={3}
                                stroke="none"
                                isAnimationActive={false}
                            >
                                {trafficData.map((item, index) => (
                                    <Cell
                                        key={item.name}
                                        fill={COLORS[index % COLORS.length]}
                                    />
                                ))}
                            </Pie>

                            <Tooltip contentStyle={tooltipStyle} />

                        </PieChart>

                    </ResponsiveContainer>
                    </div>

                    <div className="traffic-legend">

                        {trafficData.map((item, index) => (
                            <div
                                className="legend-row"
                                key={item.name}
                            >
                                <span>
                                    <span
                                        className="legend-dot"
                                        style={{
                                            background: COLORS[index % COLORS.length]
                                        }}
                                    />
                                    {item.name}
                                </span>

                                <strong>
                                    {metrics.successfulRequests
                                        ? (
                                            item.value /
                                            metrics.successfulRequests * 100
                                        ).toFixed(1)
                                        : '0.0'}%
                                </strong>
                            </div>
                        ))}

                    </div>

                </div>

            </div>

            {/* Live request logs */}

            <div className="analytics-card activity-panel">

                <div className="section-header">
                    <h3>Live Request Activity</h3>
                    <span>Latest 3 requests</span>
                </div>

                <div className="activity-logs">

                    {history.slice(-3).reverse().map(request => (
                        <div
                            className="activity-row"
                            key={`${request.id}-${request.timestamp}`}
                        >
                            <span className="log-time">
                                {new Date(request.timestamp).toLocaleTimeString()}
                            </span>

                            <span className="log-id">
                                #{request.id}
                            </span>

                            <span className={
                                request.success
                                    ? 'request-success'
                                    : 'request-failed'
                            }>
                                {request.success ? 'SUCCESS' : 'FAILED'}
                            </span>

                            <span>
                                {request.server || request.error || 'Unavailable'}
                            </span>

                            <span className="log-latency">
                                {request.responseTime.toFixed(2)} ms
                            </span>

                        </div>
                    ))}

                </div>

            </div>

        </section>
    );
}

export default PerformanceCharts;
