'use strict';

const { Router } = require('express');
const { createController } = require('../controllers/crud.controller');

const resources = [
  ['car-models', 'CarModel', 'model_id'],
  ['cars', 'Car', 'car_id'],
  ['customers', 'Customer', 'customer_id'],
  ['managers', 'Manager', 'manager_id'],
  ['sales', 'Sale', 'sale_id'],
  ['payments', 'Payment', 'payment_id'],
];

function crudRouter(models) {
  const router = Router();
  for (const [path, name, key] of resources) {
    const c = createController(models[name], key);
    router.route('/' + path).get(c.list).post(c.create).delete(c.removeAll);
    router.route('/' + path + '/:id').get(c.one).put(c.update).delete(c.remove);
  }
  return router;
}

module.exports = { resources, crudRouter };
