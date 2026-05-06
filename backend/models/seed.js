function seed(db) {
  const count = db.prepare('SELECT COUNT(*) as n FROM vehicles').get();
  if (count.n > 0) return;

  const insertVehicle = db.prepare(`
    INSERT INTO vehicles (vin, make, model, year, battery_capacity_kwh, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertDiag = db.prepare(`
    INSERT INTO diagnostic_readings
      (vehicle_id, dtc_code, description, severity, battery_state_of_health, estimated_range_km, motor_temp_c, recorded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertRec = db.prepare(`
    INSERT INTO product_recommendations
      (vehicle_id, dtc_code, product_name, category, reason, affiliate_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const vehicles = [
    { vin: '5YJSA1E26MF123456', make: 'Tesla',   model: 'Model S',   year: 2022, kwh: 100.0 },
    { vin: '1N4AZ0CP5EC123789', make: 'Nissan',   model: 'Leaf',      year: 2021, kwh: 62.0  },
    { vin: 'WBY1Z4C51FV231456', make: 'BMW',      model: 'i3',        year: 2020, kwh: 42.2  },
    { vin: 'KM8K33A63MU012345', make: 'Hyundai',  model: 'Ioniq 5',   year: 2023, kwh: 77.4  },
    { vin: '5YJYGDEE0MF000001', make: 'Tesla',    model: 'Model Y',   year: 2023, kwh: 82.0  },
  ];

  const diagnosticData = [
    // Vehicle 1 — Tesla Model S
    { code: 'BMS_a066', desc: 'Battery cell imbalance detected — one or more cell groups diverging from pack average', severity: 'warning',  soh: 91.2, range: 485, temp: 38 },
    { code: 'BMS_a041', desc: 'Mild over-temperature event logged during last charge cycle', severity: 'info',     soh: 91.2, range: 485, temp: 38 },
    { code: 'TPMS_001', desc: 'Front-left tyre pressure below recommended threshold (32 PSI → 28 PSI)', severity: 'warning',  soh: 91.2, range: 485, temp: 38 },
    // Vehicle 2 — Nissan Leaf
    { code: 'P0A0F',    desc: 'Main battery pack voltage out of range — capacity degradation detected', severity: 'critical', soh: 74.5, range: 175, temp: 55 },
    { code: 'P3101',    desc: 'High-voltage battery system thermal management fault', severity: 'critical', soh: 74.5, range: 175, temp: 55 },
    { code: 'P0AC4',    desc: 'Motor position sensor signal erratic — intermittent readings', severity: 'warning',  soh: 74.5, range: 175, temp: 55 },
    // Vehicle 3 — BMW i3
    { code: 'E01B23',   desc: 'Charging contact resistance elevated — inspect inlet port for debris', severity: 'warning',  soh: 83.7, range: 195, temp: 42 },
    { code: 'INFO_CHG', desc: 'Software update available for battery management system', severity: 'info',     soh: 83.7, range: 195, temp: 42 },
    // Vehicle 4 — Hyundai Ioniq 5
    { code: 'C1611',    desc: 'ICCU (Integrated Charging Control Unit) communication fault', severity: 'critical', soh: 97.1, range: 445, temp: 36 },
    { code: 'P0A94',    desc: 'DC/DC converter performance degraded — 12V system receiving reduced charge', severity: 'warning',  soh: 97.1, range: 445, temp: 36 },
    // Vehicle 5 — Tesla Model Y (healthy)
    { code: 'INFO_BAL', desc: 'Battery pack balance within optimal range — no action required', severity: 'info',     soh: 98.8, range: 510, temp: 33 },
  ];

  const recData = [
    // BMS_a066
    { vid: 1, code: 'BMS_a066', name: 'Celltop Battery Balancer BX-7', cat: 'Electronics', reason: 'Active cell balancing module reduces imbalance events and prolongs pack longevity.', url: 'https://example.com/buy/battery-balancer' },
    { vid: 1, code: 'BMS_a066', name: 'BMS Health Diagnostic Service', cat: 'Service', reason: 'Professional BMS recalibration clears persistent cell imbalance flags.', url: 'https://example.com/buy/bms-service' },
    // P0A0F
    { vid: 2, code: 'P0A0F',    name: 'Nissan Leaf 62kWh Battery Refurbishment Kit', cat: 'Parts', reason: 'Replacement cell modules restore SOH and clear P0A0F capacity fault.', url: 'https://example.com/buy/leaf-battery-kit' },
    { vid: 2, code: 'P0A0F',    name: 'BatteryTech Pro SOH Analyser',  cat: 'Electronics', reason: 'Real-time capacity monitoring helps track degradation between service visits.', url: 'https://example.com/buy/soh-analyser' },
    // P3101
    { vid: 2, code: 'P3101',    name: 'EV Thermal Management Fluid Top-Up',   cat: 'Parts',    reason: 'Correct coolant level resolves thermal management faults caused by low fluid.', url: 'https://example.com/buy/thermal-fluid' },
    { vid: 2, code: 'P3101',    name: 'Portable EV Battery Cooler Fan',        cat: 'Accessory', reason: 'Auxiliary airflow reduces peak battery temperature in hot climates.', url: 'https://example.com/buy/battery-fan' },
    // E01B23
    { vid: 3, code: 'E01B23',   name: 'EV Charge Port Cleaning Kit',           cat: 'Accessory', reason: 'Specialised contact cleaner and brush kit removes corrosion from inlet pins.', url: 'https://example.com/buy/charge-port-kit' },
    // C1611
    { vid: 4, code: 'C1611',    name: 'Hyundai ICCU Software Flash Service',   cat: 'Service',   reason: 'Factory firmware reflash resolves known ICCU communication issues on Ioniq 5.', url: 'https://example.com/buy/iccu-service' },
    { vid: 4, code: 'P0A94',    name: 'DC-DC Converter Replacement Module',    cat: 'Parts',     reason: 'OEM-grade DC/DC converter restores 12V charging performance.', url: 'https://example.com/buy/dc-dc-module' },
  ];

  const now = new Date().toISOString();

  const vehicleIds = db.transaction(() => {
    return vehicles.map((v, i) => {
      const result = insertVehicle.run(v.vin, v.make, v.model, v.year, v.kwh, new Date(Date.now() - i * 86400000 * 7).toISOString());
      return result.lastInsertRowid;
    });
  })();

  // Insert diagnostics with historical readings
  db.transaction(() => {
    const vehicleDiags = [
      diagnosticData.slice(0, 3),
      diagnosticData.slice(3, 6),
      diagnosticData.slice(6, 8),
      diagnosticData.slice(8, 10),
      diagnosticData.slice(10),
    ];
    vehicleDiags.forEach((diags, vi) => {
      const vid = vehicleIds[vi];
      // 6 historical readings spread over last 30 days
      for (let h = 5; h >= 0; h--) {
        const ts = new Date(Date.now() - h * 5 * 86400000).toISOString();
        const sohDecay = h * 0.1;
        const rangeDecay = h * 2;
        diags.forEach(d => {
          insertDiag.run(vid, d.code, d.desc, d.severity, +(d.soh - sohDecay).toFixed(1), +(d.range - rangeDecay).toFixed(0), d.temp, ts);
        });
      }
    });
  })();

  db.transaction(() => {
    recData.forEach(r => {
      const vid = vehicleIds[r.vid - 1];
      insertRec.run(vid, r.code, r.name, r.cat, r.reason, r.url, now);
    });
  })();
}

module.exports = { seed };
