function toVehicle(row) {
  if (!row) return null;
  return {
    id: row.id,
    vin: row.vin,
    make: row.make,
    model: row.model,
    year: row.year,
    batteryCapacityKwh: row.battery_capacity_kwh,
    createdAt: row.created_at,
  };
}

function getAll(db) {
  return db.prepare('SELECT * FROM vehicles ORDER BY created_at DESC').all().map(toVehicle);
}

function getById(db, id) {
  return toVehicle(db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id));
}

function create(db, { vin, make, model, year, batteryCapacityKwh }) {
  const stmt = db.prepare(`
    INSERT INTO vehicles (vin, make, model, year, battery_capacity_kwh)
    VALUES (?, ?, ?, ?, ?)
  `);
  const result = stmt.run(vin, make, model, year, batteryCapacityKwh);
  return getById(db, result.lastInsertRowid);
}

function deleteVehicle(db, id) {
  return db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, delete: deleteVehicle };
