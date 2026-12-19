'use strict';

module.exports = (db, DataTypes) => db.define('Car', {
  car_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
  model_id: { type: DataTypes.BIGINT, allowNull: false, references: { model: 'car_model', key: 'model_id' }, onDelete: 'RESTRICT', onUpdate: 'NO ACTION' },
  vin: { type: DataTypes.STRING(17), allowNull: false, unique: true },
  production_year: { type: DataTypes.SMALLINT, allowNull: false },
  color: { type: DataTypes.STRING(40), allowNull: false },
  asking_price: { type: DataTypes.DECIMAL(12,2), allowNull: false },
  status: { type: DataTypes.STRING(16), allowNull: false },
}, { tableName: 'car', timestamps: false });
