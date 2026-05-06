const express = require('express');
const router = express.Router({ mergeParams: true });
const Diagnostics = require('../models/diagnostics');
const Vehicle = require('../models/vehicles');

function requireVehicle(req, res, next) {
  const v = Vehicle.getById(req.app.locals.db, req.params.id);
  if (!v) return res.status(404).json({ error: 'Vehicle not found' });
  req.vehicle = v;
  next();
}

router.get('/', requireVehicle, (req, res) => {
  try {
    res.json({ data: Diagnostics.getLatest(req.app.locals.db, req.params.id) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/history', requireVehicle, (req, res) => {
  try {
    res.json({ data: Diagnostics.getHistory(req.app.locals.db, req.params.id) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', requireVehicle, (req, res) => {
  try {
    const { dtcCode, description, severity, batteryStateOfHealth, estimatedRangeKm, motorTempC } = req.body;
    if (!dtcCode || !description || !severity || batteryStateOfHealth == null || estimatedRangeKm == null || motorTempC == null) {
      return res.status(400).json({ error: 'All fields required: dtcCode, description, severity, batteryStateOfHealth, estimatedRangeKm, motorTempC' });
    }
    if (!['critical', 'warning', 'info'].includes(severity)) {
      return res.status(400).json({ error: 'severity must be critical, warning, or info' });
    }
    const reading = Diagnostics.create(req.app.locals.db, req.params.id, {
      dtcCode, description, severity,
      batteryStateOfHealth: parseFloat(batteryStateOfHealth),
      estimatedRangeKm: parseFloat(estimatedRangeKm),
      motorTempC: parseFloat(motorTempC),
    });
    res.status(201).json({ data: reading });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
