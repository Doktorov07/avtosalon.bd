'use strict';

module.exports = (db, DataTypes) => db.define('Manager', {
  manager_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true, allowNull: false },
  employee_no: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  full_name: { type: DataTypes.STRING(150), allowNull: false },
  active: { type: DataTypes.BOOLEAN, allowNull: false },
}, { tableName: 'manager', timestamps: false });
