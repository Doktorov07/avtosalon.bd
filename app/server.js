'use strict';

const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');

const db = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  dialect: 'postgres',
  logging: false,
});

const CarModel = db.define('CarModel', {
  model_id: { type: DataTypes.BIGINT, primaryKey: true },
  brand: DataTypes.STRING(60),
  model_name: DataTypes.STRING(80),
  generation: DataTypes.STRING(40),
}, { tableName: 'car_model', timestamps: false });

const app = express();

app.get('/', (req, res) => {
  res.json({ project: 'Автомобильный салон', database: '/health', models: '/models' });
});

app.get('/health', async (req, res) => {
  try {
    await db.authenticate();
    await CarModel.count();
    res.json({ status: 'ok', database: 'postgresql', schema: 'ready' });
  } catch (error) {
    console.error('Database check failed:', error.message);
    res.status(503).json({ status: 'unavailable' });
  }
});

app.get('/models', async (req, res) => {
  try {
    const models = await CarModel.findAll({ order: [['model_id', 'ASC']], limit: 50 });
    res.json(models);
  } catch (error) {
    console.error('Model query failed:', error.message);
    res.status(503).json({ status: 'unavailable' });
  }
});

app.listen(Number(process.env.PORT || 8080), '0.0.0.0');
