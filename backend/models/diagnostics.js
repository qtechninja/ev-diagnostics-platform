function toReading(row) {
  if (!row) return null;
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    dtcCode: row.dtc_code,
    description: row.description,
    severity: row.severity,
    batteryStateOfHealth: row.battery_state_of_health,
    estimatedRangeKm: row.estimated_range_km,
    motorTempC: row.motor_temp_c,
    recordedAt: row.recorded_at,
  };
}

// Latest reading per DTC for a vehicle
function getLatest(db, vehicleId) {
  const rows = db.prepare(`
    SELECT d.* FROM diagnostic_readings d
    INNER JOIN (
      SELECT dtc_code, MAX(recorded_at) as max_ts
      FROM diagnostic_readings WHERE vehicle_id = ?
      GROUP BY dtc_code
    ) latest ON d.dtc_code = latest.dtc_code AND d.recorded_at = latest.max_ts
    WHERE d.vehicle_id = ?
    ORDER BY d.recorded_at DESC
  `).all(vehicleId, vehicleId);
  return rows.map(toReading);
}

// Full history for charting (most recent 50 readings for this vehicle)
function getHistory(db, vehicleId) {
  return db.prepare(`
    SELECT * FROM diagnostic_readings
    WHERE vehicle_id = ?
    ORDER BY recorded_at ASC
    LIMIT 50
  `).all(vehicleId).map(toReading);
}

function create(db, vehicleId, { dtcCode, description, severity, batteryStateOfHealth, estimatedRangeKm, motorTempC }) {
  const stmt = db.prepare(`
    INSERT INTO diagnostic_readings
      (vehicle_id, dtc_code, description, severity, battery_state_of_health, estimated_range_km, motor_temp_c)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(vehicleId, dtcCode, description, severity, batteryStateOfHealth, estimatedRangeKm, motorTempC);
  return toReading(db.prepare('SELECT * FROM diagnostic_readings WHERE id = ?').get(result.lastInsertRowid));
}

module.exports = { getLatest, getHistory, create };
