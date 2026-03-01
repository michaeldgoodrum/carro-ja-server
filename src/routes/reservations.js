const express = require('express');
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const Listing = require('../models/Listing');

const router = express.Router();

// GET /reservations
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.renter) filter.renter = req.query.renter;
    if (req.query.owner) filter.owner = req.query.owner;
    if (req.query.status) filter.status = req.query.status;

    const reservations = await Reservation.find(filter)
      .populate('listing', 'title pricePerDay')
      .populate('car', 'make model year licensePlate')
      .populate('renter', 'name email phone')
      .populate('owner', 'name email phone');
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /reservations/:id
router.get('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('listing')
      .populate('car')
      .populate('renter', 'name email phone profilePicture')
      .populate('owner', 'name email phone profilePicture');
    if (!reservation) return res.status(404).json({ message: 'Reserva não encontrada.' });
    res.json(reservation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /reservations
router.post(
  '/',
  [
    body('listing').notEmpty().withMessage('Anúncio é obrigatório.'),
    body('renter').notEmpty().withMessage('Locatário é obrigatório.'),
    body('startDate').isISO8601().withMessage('Data de início inválida.'),
    body('endDate').isISO8601().withMessage('Data de fim inválida.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const listing = await Listing.findById(req.body.listing).populate('car');
      if (!listing) return res.status(404).json({ message: 'Anúncio não encontrado.' });

      const startDate = new Date(req.body.startDate);
      const endDate = new Date(req.body.endDate);
      if (endDate <= startDate) {
        return res.status(400).json({ message: 'Data de fim deve ser após a data de início.' });
      }

      const msPerDay = 1000 * 60 * 60 * 24;
      const totalDays = Math.ceil((endDate - startDate) / msPerDay);
      const totalPrice = totalDays * listing.pricePerDay;

      const reservation = new Reservation({
        ...req.body,
        car: listing.car._id,
        owner: listing.owner,
        totalDays,
        totalPrice,
      });

      await reservation.save();
      res.status(201).json(reservation);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// PATCH /reservations/:id/status
router.patch('/:id/status', async (req, res) => {
  const { status, cancellationReason, cancelledBy } = req.body;
  const validStatuses = ['pending', 'confirmed', 'active', 'completed', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Status inválido.' });
  }

  try {
    const update = { status };
    if (status === 'cancelled') {
      update.cancellationReason = cancellationReason;
      update.cancelledAt = new Date();
      update.cancelledBy = cancelledBy;
    }

    const reservation = await Reservation.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!reservation) return res.status(404).json({ message: 'Reserva não encontrada.' });
    res.json(reservation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /reservations/:id
router.delete('/:id', async (req, res) => {
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Reserva não encontrada.' });
    res.json({ message: 'Reserva removida.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
