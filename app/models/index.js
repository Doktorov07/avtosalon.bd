'use strict';

const { DataTypes } = require('sequelize');

module.exports = (db) => {
  const CarModel = require('./car_model.model')(db, DataTypes);
  const Car = require('./car.model')(db, DataTypes);
  const Customer = require('./customer.model')(db, DataTypes);
  const Manager = require('./manager.model')(db, DataTypes);
  const Sale = require('./sale.model')(db, DataTypes);
  const Payment = require('./payment.model')(db, DataTypes);

  const models = { CarModel, Car, Customer, Manager, Sale, Payment };
  require('./references.model')(models);
  return models;
};
