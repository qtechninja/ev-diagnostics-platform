const express = require('express');
const router = express.Router();
const Vehicle = require('../models/vehicles');

router.get('/', (req, res) => {
  try {
    res.json({ data: Vehicle.getAll(req.app.locals.db) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const v = Vehicle.getById(req.app.locals.db, req.params.id);
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ data: v });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { vin, make, model, year, batteryCapacityKwh } = req.body;
    if (!vin || !make || !model || !year || !batteryCapacityKwh) {
      return res.status(400).json({ error: 'vin, make, model, year, and batteryCapacityKwh are required' });
    }
    if (isNaN(year) || year < 2000 || year > 2030) {
      return res.status(400).json({ error: 'year must be between 2000 and 2030' });
    }
    if (isNaN(batteryCapacityKwh) || batteryCapacityKwh <= 0) {
      return res.status(400).json({ error: 'batteryCapacityKwh must be a positive number' });
    }
    const v = Vehicle.create(req.app.locals.db, { vin, make, model, year: parseInt(year), batteryCapacityKwh: parseFloat(batteryCapacityKwh) });
    res.status(201).json({ data: v });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'A vehicle with that VIN already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const v = Vehicle.getById(req.app.locals.db, req.params.id);
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    Vehicle.delete(req.app.locals.db, req.params.id);
    res.json({ data: { deleted: true } });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
