'use strict';

module.exports = (db, DataTypes) => db.define('CarModel', {
  model_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
  brand: { type: DataTypes.STRING(60), allowNull: false },
  model_name: { type: DataTypes.STRING(80), allowNull: false },
  generation: { type: DataTypes.STRING(40), allowNull: false },
}, { tableName: 'car_model', timestamps: false, indexes: [{ unique: true, fields: ['brand', 'model_name', 'generation'] }] });
