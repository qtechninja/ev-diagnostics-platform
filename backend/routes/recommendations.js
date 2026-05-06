const express = require('express');
const router = express.Router({ mergeParams: true });
const Recommendations = require('../models/recommendations');
const Vehicle = require('../models/vehicles');

router.get('/', (req, res) => {
  try {
    const v = Vehicle.getById(req.app.locals.db, req.params.id);
    if (!v) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ data: Recommendations.getByVehicle(req.app.locals.db, req.params.id) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
