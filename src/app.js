const express = require('express');
const cors = require('cors');

const usersRouter = require('./routes/users');
const carsRouter = require('./routes/cars');
const listingsRouter = require('./routes/listings');
const reservationsRouter = require('./routes/reservations');
const paymentsRouter = require('./routes/payments');
const messagesRouter = require('./routes/messages');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'carro-ja-server' }));

app.use('/users', usersRouter);
app.use('/cars', carsRouter);
app.use('/listings', listingsRouter);
app.use('/reservations', reservationsRouter);
app.use('/payments', paymentsRouter);
app.use('/messages', messagesRouter);

app.use((req, res) => res.status(404).json({ message: 'Rota não encontrada.' }));

module.exports = app;
