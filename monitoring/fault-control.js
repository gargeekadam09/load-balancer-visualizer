
const { execFile } = require('node:child_process');
const path = require('node:path');

const composeFile = path.resolve(
    __dirname,
    '../docker-compose.yml'
);

let operationInProgress = false;

function registerFaultControls(app) {

    function controlServer(action, req, res) {

        const allowedOrigins = [
            'http://localhost:5173',
            'http://127.0.0.1:5173'
        ];

        const allowedHosts = [
            'localhost:4000',
            '127.0.0.1:4000'
        ];

        const origin = req.get('origin');

        if (
            !allowedHosts.includes(req.get('host')) ||
            (origin && !allowedOrigins.includes(origin)) ||
            req.get('X-Demo-Control') !== '1'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        if (operationInProgress) {
            return res.status(409).json({
                success: false,
                message: 'Another operation is in progress'
            });
        }

        operationInProgress = true;

        execFile(
            'docker',
            [
                'compose',
                '-f',
                composeFile,
                action,
                'server2'
            ],
            {
                timeout: 30000,
                windowsHide: true
            },
            (error, stdout, stderr) => {

                operationInProgress = false;

                if (error) {
                    console.error(
                        'Docker operation failed:',
                        stderr || error.message
                    );

                    return res.status(500).json({
                        success: false,
                        message: 'Docker operation failed'
                    });
                }

                const message = action === 'stop'
                    ? 'Server-02 stop completed'
                    : 'Server-02 start completed';

                console.log(`[FAULT CONTROL] ${message}`);

                res.json({
                    success: true,
                    server: 'Server-02',
                    action,
                    message,
                    timestamp: new Date().toISOString()
                });
            }
        );
    }

    app.post('/api/server2/stop', (req, res) => {
        controlServer('stop', req, res);
    });

    app.post('/api/server2/start', (req, res) => {
        controlServer('start', req, res);
    });
}

module.exports = registerFaultControls;
