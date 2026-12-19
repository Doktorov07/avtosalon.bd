'use strict';

const { DataTypes } = require('sequelize');

module.exports = (db) => {
  const CarModel = require('./car_model.model')(db, DataTypes);
  const Car = require('./car.model')(db, DataTypes);
  const Customer = require('./customer.model')(db, DataTypes);
  const Manager = require('./manager.model')(db, DataTypes);
  const Sale = require('./sale.model')(db, DataTypes);
  const Payment = require('./payment.model')(db, DataTypes);

  const actions = { onDelete: 'RESTRICT', onUpdate: 'NO ACTION' };
  CarModel.hasMany(Car, { ...actions, as: 'cars', foreignKey: 'model_id' });
  Car.belongsTo(CarModel, { ...actions, as: 'model', foreignKey: 'model_id' });
  Car.hasOne(Sale, { ...actions, as: 'sale', foreignKey: 'car_id' });
  Sale.belongsTo(Car, { ...actions, as: 'car', foreignKey: 'car_id' });
  Customer.hasMany(Sale, { ...actions, as: 'sales', foreignKey: 'customer_id' });
  Sale.belongsTo(Customer, { ...actions, as: 'customer', foreignKey: 'customer_id' });
  Manager.hasMany(Sale, { ...actions, as: 'sales', foreignKey: 'manager_id' });
  Sale.belongsTo(Manager, { ...actions, as: 'manager', foreignKey: 'manager_id' });
  Sale.hasMany(Payment, { ...actions, as: 'payments', foreignKey: 'sale_id' });
  Payment.belongsTo(Sale, { ...actions, as: 'sale', foreignKey: 'sale_id' });

  return { CarModel, Car, Customer, Manager, Sale, Payment };
};
