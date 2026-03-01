const express = require('express');
const { body, validationResult } = require('express-validator');
const Payment = require('../models/Payment');

const router = express.Router();

// GET /payments
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.payer) filter.payer = req.query.payer;
    if (req.query.recipient) filter.recipient = req.query.recipient;
    if (req.query.reservation) filter.reservation = req.query.reservation;
    if (req.query.status) filter.status = req.query.status;

    const payments = await Payment.find(filter)
      .populate('reservation', 'startDate endDate totalPrice status')
      .populate('payer', 'name email')
      .populate('recipient', 'name email');
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /payments/:id
router.get('/:id', async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('reservation')
      .populate('payer', 'name email')
      .populate('recipient', 'name email');
    if (!payment) return res.status(404).json({ message: 'Pagamento não encontrado.' });
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /payments
router.post(
  '/',
  [
    body('reservation').notEmpty().withMessage('Reserva é obrigatória.'),
    body('payer').notEmpty().withMessage('Pagador é obrigatório.'),
    body('recipient').notEmpty().withMessage('Destinatário é obrigatório.'),
    body('amount').isFloat({ min: 0 }).withMessage('Valor inválido.'),
    body('method')
      .isIn(['credit_card', 'debit_card', 'pix', 'boleto'])
      .withMessage('Método de pagamento inválido.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const payment = new Payment(req.body);
      await payment.save();
      res.status(201).json(payment);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// PATCH /payments/:id/status
router.patch('/:id/status', async (req, res) => {
  const { status, transactionId, refundReason } = req.body;
  const validStatuses = ['pending', 'completed', 'failed', 'refunded'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Status inválido.' });
  }

  try {
    const update = { status };
    if (status === 'completed') update.paidAt = new Date();
    if (status === 'refunded') {
      update.refundedAt = new Date();
      update.refundReason = refundReason;
    }
    if (transactionId) update.transactionId = transactionId;

    const payment = await Payment.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!payment) return res.status(404).json({ message: 'Pagamento não encontrado.' });
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
