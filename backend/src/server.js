require('dotenv').config();
const http = require('node:http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const app = require('./app');
const { allowedOrigins } = require('./config/cors');
const User = require('./models/user');
const Role = require('./models/role');
const verifyAccessToken = require('./auth/verifyAccessToken');
const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;
async function start() {
    if (!mongoUri) throw new Error('MONGODB_URI is required');
    if (!jwtSecret || Buffer.byteLength(jwtSecret) < 32) {
        throw new Error('JWT_SECRET must contain at least 32 bytes of cryptographically random data');
    }
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
    const server = http.createServer(app);
    const io = new Server(server, {
        cors: { origin: allowedOrigins }
    });
    app.set('io', io);
    io.use(async (socket, next) => {
        let claims;
        try {
            claims = verifyAccessToken(socket.handshake.auth?.token);
        } catch {
            return next(new Error('Invalid or expired access token'));
        }
        try {
            const user = await User.findById(claims.sub).select('account role').lean();
            if (!user || user.account.toString() !== claims.accountId) {
                return next(new Error('Invalid or expired access token'));
            }

            const role = await Role.findById(user.role).select('name').lean();
            if (!role || !['ROLE_ADMIN', 'ROLE_STAFF', 'ROLE_STUDENT', 'ROLE_FACULTY'].includes(role.name)) {
                return next(new Error('This account cannot receive issue updates'));
            }

            socket.data.accountId = user.account.toString();
            next();
        } catch (error) {
            console.error('Socket authentication failed:', error.message);
            next(new Error('Socket authentication is unavailable'));
        }
    });
    io.on('connection', (socket) => {
        socket.join(`account:${socket.data.accountId}`);
    });
    server.listen(port, () => console.log(`API listening on port ${port}`));
    const shutdown = async (signal) => {
        console.log(`${signal} received; closing server`);
        io.close(async () => {
            await mongoose.disconnect();
            process.exit(0);
        });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
}
start().catch((error) => {
    console.error('Startup failed:', error.message);
    process.exit(1);
});