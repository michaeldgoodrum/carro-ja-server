const express = require('express');
const { body, validationResult } = require('express-validator');
const Listing = require('../models/Listing');

const router = express.Router();

// GET /listings
router.get('/', async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.owner) filter.owner = req.query.owner;
    if (req.query.city) filter['location.city'] = new RegExp(req.query.city, 'i');
    if (req.query.state) filter['location.state'] = req.query.state;
    if (req.query.maxPrice) filter.pricePerDay = { $lte: Number(req.query.maxPrice) };

    const listings = await Listing.find(filter)
      .populate('car')
      .populate('owner', 'name profilePicture rating');
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /listings/:id
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('car')
      .populate('owner', 'name phone profilePicture rating');
    if (!listing) return res.status(404).json({ message: 'Anúncio não encontrado.' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /listings
router.post(
  '/',
  [
    body('car').notEmpty().withMessage('Carro é obrigatório.'),
    body('owner').notEmpty().withMessage('Proprietário é obrigatório.'),
    body('title').notEmpty().withMessage('Título é obrigatório.'),
    body('pricePerDay').isFloat({ min: 0 }).withMessage('Preço por dia inválido.'),
    body('location.city').notEmpty().withMessage('Cidade é obrigatória.'),
    body('location.state').notEmpty().withMessage('Estado é obrigatório.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const listing = new Listing(req.body);
      await listing.save();
      res.status(201).json(listing);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// PATCH /listings/:id
router.patch('/:id', async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!listing) return res.status(404).json({ message: 'Anúncio não encontrado.' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /listings/:id
router.delete('/:id', async (req, res) => {
  try {
    const listing = await Listing.findByIdAndDelete(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Anúncio não encontrado.' });
    res.json({ message: 'Anúncio removido.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
