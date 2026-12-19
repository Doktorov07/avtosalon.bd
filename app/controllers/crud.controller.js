'use strict';

const { ValidationError, ForeignKeyConstraintError, UniqueConstraintError, DatabaseError } = require('sequelize');

const validId = value => /^[1-9]\d{0,18}$/.test(value) && BigInt(value) <= 9223372036854775807n;
const bad = message => Object.assign(new Error(message), { status: 400 });

function createController(model, key) {
  const fields = Object.keys(model.rawAttributes).filter(name => name !== key);
  const required = fields.filter(name => model.rawAttributes[name].allowNull === false);
  function payload(req, creating) {
    const data = req.body;
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw bad('Expected a JSON object');
    const names = Object.keys(data);
    if (!names.length || names.some(name => !fields.includes(name))) throw bad('Invalid or empty fields');
    if (creating && required.some(name => data[name] === undefined || data[name] === null)) {
      throw bad('Required fields are missing');
    }
    return data;
  }
  async function find(req, res) {
    if (!validId(req.params.id)) throw bad('Invalid identifier');
    const row = await model.findByPk(req.params.id);
    if (!row) res.status(404).json({ error: 'Record not found' });
    return row;
  }
  function handle(fn) {
    return async (req, res, next) => {
      try { await fn(req, res); }
      catch (error) {
        if (error instanceof ForeignKeyConstraintError || error instanceof UniqueConstraintError) {
          return res.status(409).json({ error: 'Constraint conflict' });
        }
        if (error.status === 400 || error instanceof ValidationError ||
            (error instanceof DatabaseError && /^(22|23502|23514)/.test(error.parent?.code ?? ''))) {
          return res.status(400).json({ error: 'Invalid input' });
        }
        next(error);
      }
    };
  }
  return {
    list: handle(async (req, res) => res.json(await model.findAll({ order: [[key, 'ASC']] }))),
    create: handle(async (req, res) => res.status(201).json(await model.create(payload(req, true)))),
    one: handle(async (req, res) => { const row = await find(req, res); if (row) res.json(row); }),
    update: handle(async (req, res) => {
      const row = await find(req, res);
      if (row) res.json(await row.update(payload(req, false)));
    }),
    remove: handle(async (req, res) => {
      const row = await find(req, res);
      if (row) { await row.destroy(); res.sendStatus(204); }
    }),
    removeAll: handle(async (req, res) => {
      if (req.query.confirm !== 'true') throw bad('Pass confirm=true to delete the collection');
      res.json({ deleted: await model.destroy({ where: {} }) });
    }),
  };
}

module.exports = { createController, validId };
