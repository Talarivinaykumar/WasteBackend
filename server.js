const dotenv = require('dotenv');
dotenv.config();

const app = require('./src/app');
const connectDB = require('./src/config/db');
const http = require('http');
const { Server } = require('socket.io');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

const server = http.createServer(app);

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "*", // allow all origins for now
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    logger.info(`A user connected: ${socket.id}`);
    
    socket.on('join', (userId) => {
        socket.join(userId);
        logger.info(`User joined: ${userId}`);
    });

    socket.on('disconnect', () => {
        logger.info('User disconnected');
    });
});

// Export io for use in controllers
global.io = io;

server.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Graceful Shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.info('SIGINT signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});
