'use strict';

const express = require('express');
const { Sequelize } = require('sequelize');

const db = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  dialect: 'postgres',
  define: { underscored: true },
  logging: false,
});

const models = require('./models')(db);
const { CarModel, Sale } = models;

const app = express();
app.use(express.json({ limit: '100kb' }));
app.use('/api', require('./routes/crud.routes').crudRouter(models));
app.use('/api', require('./routes/queries.routes').queriesRouter(db, models));
const swaggerUi = require('swagger-ui-express');
const openapi = require('./docs/openapi')(models);
app.get('/api-docs/openapi.json', (req, res) => res.json(openapi));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.get('/', (req, res) => {
  res.json({ project: 'Автомобильный салон', database: '/health', models: '/models', docs: '/api-docs/' });
});

app.get('/health', async (req, res) => {
  try {
    await db.authenticate();
    await Promise.all(Object.values(models).map(model => model.count()));
    res.json({ status: 'ok', database: 'postgresql', schema: 'ready', models: Object.keys(models).length });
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

app.get('/sales', async (req, res) => {
  try {
    const sales = await Sale.findAll({
      include: ['car', 'customer', 'manager', 'payments'],
      order: [['sale_id', 'ASC']],
      limit: 50,
    });
    res.json(sales);
  } catch (error) {
    console.error('Sales query failed:', error.message);
    res.status(503).json({ status: 'unavailable' });
  }
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  if (error.status === 413) return res.status(413).json({ error: 'Request is too large' });
  console.error(error.message);
  res.status(503).json({ error: 'Service unavailable' });
});

app.listen(Number(process.env.PORT || 8080), '0.0.0.0');
