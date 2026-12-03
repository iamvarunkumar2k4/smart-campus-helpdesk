const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { allowedOrigins } = require('./config/cors');
const accountsRouter = require('./routes/account');
const authRouter = require('./routes/authorization');
const authenticate = require('./middlewares/authenticate');
const { notFound, errorHandler } = require('./middlewares/errors');
const usersRouter = require('./routes/user');
const buildingsRouter = require('./routes/building');
const categoriesRouter = require('./routes/category');
const devicesRouter = require('./routes/device');
const issuesRouter = require('./routes/issue');

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins }));
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/v1/auth', authRouter);
app.use('/api/v1', authenticate);
app.use('/api/v1/accounts', accountsRouter);
app.use('/api/v1/accounts/:accountId/buildings', buildingsRouter);
app.use('/api/v1/accounts/:accountId/categories', categoriesRouter);
app.use('/api/v1/accounts/:accountId/devices', devicesRouter);
app.use('/api/v1/accounts/:accountId/issues', issuesRouter);
app.use('/api/v1/accounts/:accountId/users', usersRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;