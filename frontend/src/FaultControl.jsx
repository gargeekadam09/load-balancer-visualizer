
import { useState } from 'react';
import { Power, RefreshCw, ShieldAlert } from 'lucide-react';

function FaultControl({ metrics, connected}) {

    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState(false);

    const server2 = metrics.servers.find(
        server => server.id === 'Server-02'
    );

    const activeServers = metrics.activeServers;
    const totalServers = metrics.servers.length;

    const allOnline = activeServers === totalServers;

    const systemHealth = !connected
        ? 'UNKNOWN'
        : allOnline
            ? 'OPERATIONAL'
            : activeServers > 0
                ? 'DEGRADED'
                : 'UNAVAILABLE';

    async function controlServer(action) {

        if (busy || !connected) return;

        setBusy(true);
        setError(false);

        setMessage(
            action === 'stop'
                ? 'Stopping Server-02...'
                : 'Restoring Server-02...'
        );

        try {
            const response = await fetch(
                `/api/server2/${action}`,
                {
                    method: 'POST',
                    headers: {
                        'X-Demo-Control': '1'
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Operation failed'
                );
            }

            setMessage(data.message);

        } catch (err) {
            setError(true);
            setMessage(err.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="fault-panel">

            <div className="fault-heading">
                <ShieldAlert size={24} />

                <div>
                    <h3>Fault Injection Lab</h3>

                    <p>
                        Controlled failure and recovery
                    </p>
                </div>
            </div>

            <div className="system-health">

                <span>BACKEND HEALTH</span>

                <strong className={
                    !connected
                        ? 'health-degraded'
                        : allOnline
                            ? 'health-operational'
                            : activeServers > 0
                                ? 'health-degraded'
                                : 'health-unavailable'
                }>
                    ● {systemHealth}
                </strong>

                <small>
                    {connected
                        ? `${activeServers}/${totalServers} servers online`
                        : 'Monitoring disconnected'}
                </small>

            </div>

            <div className="fault-actions">

                <button
                    className="fault-button stop-button"
                    disabled={
                        busy ||
                        !connected ||
                        server2?.status !== 'online'
                    }
                    onClick={() => controlServer('stop')}
                >
                    <Power size={16} />
                    Stop Server-02
                </button>

                <button
                    className="fault-button restore-button"
                    disabled={
                        busy ||
                        !connected ||
                        server2?.status !== 'offline'
                    }
                    onClick={() => controlServer('start')}
                >
                    <RefreshCw size={16} />
                    Restore Server-02
                </button>

            </div>

            {message && (
                <p
                    role="status"
                    className={`fault-message ${
                        error ? 'request-failed' : ''
                    }`}
                >
                    {message}
                </p>
            )}



        </section>
    );
}

export default FaultControl;


export function SystemEvents({ events, connected }) {
    return (
        <section className="system-events">

            <div className="event-header">
                <h4>System Event Timeline</h4>

                <span>
                    {connected ? '● LIVE' : 'DISCONNECTED'}
                </span>
            </div>

            <div className="event-list">

                {events.length === 0 && (
                    <p>Waiting for system events...</p>
                )}

                {events.map(event => (
                    <div
                        key={event.id}
                        className={`event-row event-${event.type}`}
                    >
                        <span className="event-time">
                            {new Date(event.timestamp)
                                .toLocaleTimeString()}
                        </span>

                        <span>● {event.message}</span>
                    </div>
                ))}

            </div>

        </section>
    );
}
