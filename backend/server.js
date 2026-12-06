
const express = require('express');

const app = express();

const PORT = process.env.PORT || 3000;
const SERVER_ID = process.env.SERVER_ID || 'Server-01';

app.get('/', (req, res) => {
    res.json({
        server: SERVER_ID,
        message: 'Request processed successfully'
    });
});

app.get('/health', (req, res) => {
    res.status(200).json({
        server: SERVER_ID,
        status: 'healthy'
    });
});

app.listen(PORT, () => {
    console.log(`${SERVER_ID} running on port ${PORT}`);
});
