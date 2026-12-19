'use strict';

const { Router } = require('express');
const { QueryTypes } = require('sequelize');
const { validId } = require('../controllers/crud.controller');

const queries = [
  { path: '/cars/:id/model-name', sql: 'SELECT m.model_name FROM car c JOIN car_model m USING (model_id) WHERE c.car_id = :id', one: true },
  { path: '/cars/:id/model', sql: 'SELECT m.* FROM car c JOIN car_model m USING (model_id) WHERE c.car_id = :id', model: 'CarModel', one: true },
  { path: '/car-models/:id/cars', sql: 'SELECT * FROM car WHERE model_id = :id ORDER BY car_id', model: 'Car' },
  { path: '/customers/:id/sales', sql: 'SELECT * FROM sale WHERE customer_id = :id ORDER BY sale_id', model: 'Sale' },
  { path: '/managers/:id/sales', sql: 'SELECT * FROM sale WHERE manager_id = :id ORDER BY sale_id', model: 'Sale' },
  { path: '/sales/:id/payments', sql: 'SELECT * FROM payment WHERE sale_id = :id ORDER BY payment_id', model: 'Payment' },
  { path: '/sales/:id/balance', sql: 'SELECT s.sale_id, s.agreed_price, COALESCE(SUM(p.amount), 0)::numeric(12,2) AS paid, (s.agreed_price - COALESCE(SUM(p.amount), 0))::numeric(12,2) AS balance FROM sale s LEFT JOIN payment p USING (sale_id) WHERE s.sale_id = :id GROUP BY s.sale_id', one: true },
];

function queriesRouter(db, models) {
  const router = Router();
  for (const entry of queries) {
    router.get(entry.path, async (req, res, next) => {
      if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid identifier' });
      try {
        const options = { replacements: { id: req.params.id }, type: QueryTypes.SELECT };
        if (entry.model) Object.assign(options, { model: models[entry.model], mapToModel: true });
        const rows = await db.query(entry.sql, options);
        if (!entry.one) return res.json(rows);
        if (!rows.length) return res.status(404).json({ error: 'Record not found' });
        res.json(rows[0]);
      } catch (error) { next(error); }
    });
  }
  return router;
}

module.exports = { queries, queriesRouter };
