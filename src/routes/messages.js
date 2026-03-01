const express = require('express');
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');

const router = express.Router();

// GET /messages
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.sender) filter.sender = req.query.sender;
    if (req.query.recipient) filter.recipient = req.query.recipient;
    if (req.query.reservation) filter.reservation = req.query.reservation;

    const messages = await Message.find(filter)
      .populate('sender', 'name profilePicture')
      .populate('recipient', 'name profilePicture')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /messages/:id
router.get('/:id', async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('sender', 'name profilePicture')
      .populate('recipient', 'name profilePicture');
    if (!message) return res.status(404).json({ message: 'Mensagem não encontrada.' });
    res.json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /messages
router.post(
  '/',
  [
    body('sender').notEmpty().withMessage('Remetente é obrigatório.'),
    body('recipient').notEmpty().withMessage('Destinatário é obrigatório.'),
    body('content').notEmpty().withMessage('Conteúdo é obrigatório.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const message = new Message(req.body);
      await message.save();
      res.status(201).json(message);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// PATCH /messages/:id/read
router.patch('/:id/read', async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    if (!message) return res.status(404).json({ message: 'Mensagem não encontrada.' });
    res.json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /messages/:id
router.delete('/:id', async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ message: 'Mensagem não encontrada.' });
    res.json({ message: 'Mensagem removida.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
