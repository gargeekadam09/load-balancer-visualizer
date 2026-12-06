
export function createEventTracker() {

    let previousStatus = null;
    let previousRequestKey = null;
    let pending = null;
    let events = [];
    let sequence = 0;

    return function trackEvents(data) {

        const status = data.servers.find(
            server => server.id === 'Server-02'
        )?.status;

        const request = data.latestRequest;

        const requestKey = request
            ? `${request.id}-${request.timestamp}`
            : null;

        const newRequest =
            requestKey && requestKey !== previousRequestKey;

        previousRequestKey = requestKey;

        const now = Date.now();
        let changed = false;

        function addEvent(type, message) {

            events = [{
                id: ++sequence,
                type,
                message,
                timestamp: now
            }, ...events].slice(0, 8);

            changed = true;
        }

        if (
            ['online', 'offline'].includes(status) &&
            status !== previousStatus
        ) {

            if (previousStatus === null) {

                addEvent(
                    'info',
                    `Monitoring started — ${data.activeServers}/${data.servers.length} servers online`
                );

            } else if (status === 'offline') {

                addEvent(
                    'failure',
                    'Server-02 failure detected'
                );

                pending = {
                    type: 'failover',
                    startedAt: now
                };

            } else {

                addEvent(
                    'recovery',
                    'Server-02 recovery detected'
                );

                pending = {
                    type: 'recovery',
                    startedAt: now
                };
            }

            previousStatus = status;

        } else if (pending && newRequest && request.success) {

            const elapsed = now - pending.startedAt;

            if (
                pending.type === 'failover' &&
                status === 'offline' &&
                request.server !== 'Server-02'
            ) {

                addEvent(
                    'warning',
                    `Traffic continues via ${request.server} — observed after ${elapsed} ms`
                );

                pending = null;

            } else if (
                pending.type === 'recovery' &&
                status === 'online' &&
                request.server === 'Server-02'
            ) {

                addEvent(
                    'recovery',
                    `Server-02 processing requests again — observed after ${elapsed} ms`
                );

                pending = null;
            }
        }

        return changed ? events : null;
    };
}
