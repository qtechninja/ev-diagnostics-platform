function toRec(row) {
  if (!row) return null;
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    dtcCode: row.dtc_code,
    productName: row.product_name,
    category: row.category,
    reason: row.reason,
    affiliateUrl: row.affiliate_url,
    createdAt: row.created_at,
  };
}

function getByVehicle(db, vehicleId) {
  return db.prepare(`
    SELECT * FROM product_recommendations
    WHERE vehicle_id = ?
    ORDER BY created_at DESC
  `).all(vehicleId).map(toRec);
}

function create(db, vehicleId, { dtcCode, productName, category, reason, affiliateUrl }) {
  const stmt = db.prepare(`
    INSERT INTO product_recommendations (vehicle_id, dtc_code, product_name, category, reason, affiliate_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(vehicleId, dtcCode, productName, category, reason, affiliateUrl);
  return toRec(db.prepare('SELECT * FROM product_recommendations WHERE id = ?').get(result.lastInsertRowid));
}

module.exports = { getByVehicle, create };
