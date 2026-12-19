'use strict';

module.exports = (db, DataTypes) => db.define('Sale', {
  sale_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
  car_id: { type: DataTypes.BIGINT, allowNull: false, unique: true, references: { model: 'car', key: 'car_id' }, onDelete: 'RESTRICT', onUpdate: 'NO ACTION' },
  customer_id: { type: DataTypes.BIGINT, allowNull: false, references: { model: 'customer', key: 'customer_id' }, onDelete: 'RESTRICT', onUpdate: 'NO ACTION' },
  manager_id: { type: DataTypes.BIGINT, allowNull: false, references: { model: 'manager', key: 'manager_id' }, onDelete: 'RESTRICT', onUpdate: 'NO ACTION' },
  contract_no: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  sale_date: { type: DataTypes.DATEONLY, allowNull: false },
  agreed_price: { type: DataTypes.DECIMAL(12,2), allowNull: false },
  status: { type: DataTypes.STRING(16), allowNull: false },
}, { tableName: 'sale', timestamps: false });
