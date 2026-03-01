const express = require('express');
const { body, validationResult } = require('express-validator');
const Car = require('../models/Car');

const router = express.Router();

// GET /cars
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.owner) filter.owner = req.query.owner;
    if (req.query.fuel) filter.fuel = req.query.fuel;
    if (req.query.transmission) filter.transmission = req.query.transmission;
    const cars = await Car.find(filter).populate('owner', 'name email');
    res.json(cars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /cars/:id
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('owner', 'name email phone');
    if (!car) return res.status(404).json({ message: 'Carro não encontrado.' });
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /cars
router.post(
  '/',
  [
    body('owner').notEmpty().withMessage('Proprietário é obrigatório.'),
    body('make').notEmpty().withMessage('Marca é obrigatória.'),
    body('model').notEmpty().withMessage('Modelo é obrigatório.'),
    body('year').isInt({ min: 1980 }).withMessage('Ano inválido.'),
    body('licensePlate').notEmpty().withMessage('Placa é obrigatória.'),
    body('transmission').isIn(['manual', 'automatic', 'cvt']).withMessage('Câmbio inválido.'),
    body('fuel')
      .isIn(['gasoline', 'ethanol', 'flex', 'diesel', 'electric', 'hybrid'])
      .withMessage('Combustível inválido.'),
    body('seats').isInt({ min: 1, max: 12 }).withMessage('Número de assentos inválido.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const car = new Car(req.body);
      await car.save();
      res.status(201).json(car);
    } catch (err) {
      if (err.code === 11000) return res.status(409).json({ message: 'Placa ou RENAVAM já cadastrado.' });
      res.status(500).json({ message: err.message });
    }
  }
);

// PATCH /cars/:id
router.patch('/:id', async (req, res) => {
  try {
    const car = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!car) return res.status(404).json({ message: 'Carro não encontrado.' });
    res.json(car);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /cars/:id
router.delete('/:id', async (req, res) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) return res.status(404).json({ message: 'Carro não encontrado.' });
    res.json({ message: 'Carro removido.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
