'use strict';

module.exports = (db, DataTypes) => db.define('Customer', {
  customer_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
  full_name: { type: DataTypes.STRING(150), allowNull: false },
  phone: { type: DataTypes.STRING(30), allowNull: false },
  email: { type: DataTypes.STRING(254), allowNull: true },
}, { tableName: 'customer', timestamps: false });
