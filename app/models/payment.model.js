'use strict';

module.exports = (db, DataTypes) => db.define('Payment', {
  payment_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
  sale_id: { type: DataTypes.BIGINT, allowNull: false, references: { model: 'sale', key: 'sale_id' }, onDelete: 'RESTRICT', onUpdate: 'NO ACTION' },
  paid_on: { type: DataTypes.DATEONLY, allowNull: false },
  amount: { type: DataTypes.DECIMAL(12,2), allowNull: false },
  method: { type: DataTypes.STRING(16), allowNull: false },
  receipt_no: { type: DataTypes.STRING(40), allowNull: false, unique: true },
}, { tableName: 'payment', timestamps: false });
