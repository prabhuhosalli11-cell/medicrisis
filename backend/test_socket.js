const io = require('socket.io-client');
const socket = io('http://127.0.0.1:3000');
socket.on('connect', () => {
    console.log('Successfully connected to Socket.IO!');
    process.exit(0);
});
socket.on('connect_error', (err) => {
    console.error('Connection failed:', err.message);
    process.exit(1);
});
