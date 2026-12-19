'use strict';

const swaggerJsdoc = require('swagger-jsdoc');
const { resources } = require('../routes/crud.routes');
const { queries } = require('../routes/queries.routes');

const json = schema => ({ 'application/json': { schema } });
const types = { BIGINT: { type: 'string', pattern: '^[1-9][0-9]*$' }, SMALLINT: { type: 'integer' },
  DECIMAL: { type: 'string', example: '125000.00' }, BOOLEAN: { type: 'boolean' },
  DATEONLY: { type: 'string', format: 'date' }, STRING: { type: 'string' } };
const ref = name => ({ $ref: '#/components/schemas/' + name });
const array = items => ({ type: 'array', items });
const id = { name: 'id', in: 'path', required: true, schema: types.BIGINT };
const response = (description, schema) => ({ description, ...(schema && { content: json(schema) }) });
const errors = { 400: response('Некорректный запрос', ref('Error')), 404: response('Запись не найдена', ref('Error')),
  409: response('Конфликт ограничения базы', ref('Error')), 503: response('База недоступна', ref('Error')) };

function specification(models) {
  const schemas = {
    Error: { type: 'object', properties: { error: { type: 'string' }, status: { type: 'string' } } },
    Health: { type: 'object', properties: { status: { type: 'string', example: 'ok' }, database: { type: 'string', example: 'postgresql' }, schema: { type: 'string', example: 'ready' }, models: { type: 'integer', example: 6 } } },
    Home: { type: 'object', properties: Object.fromEntries(['project', 'database', 'models', 'docs'].map(key => [key, { type: 'string' }])) },
    DeleteResult: { type: 'object', properties: { deleted: { type: 'integer', minimum: 0 } } },
    ModelName: { type: 'object', properties: { model_name: { type: 'string' } } },
    Balance: { type: 'object', properties: { sale_id: types.BIGINT, agreed_price: types.DECIMAL, paid: types.DECIMAL, balance: types.DECIMAL } },
  };
  const get = (summary, schema, tag='Сервис') => ({ get: { tags: [tag], summary, responses: { 200: response('Успешно', schema), 503: errors[503] } } });
  const paths = { '/': get('Главная страница', ref('Home')), '/health': get('Проверка всех моделей', ref('Health')),
    '/models': get('Справочник моделей', array(ref('CarModel'))), '/sales': get('Продажи со связанными записями', array(ref('SaleDetails'))) };
  for (const [segment, name, key] of resources) {
    const properties = {}, required = [];
    for (const [field, attribute] of Object.entries(models[name].rawAttributes)) {
      properties[field] = { ...(types[attribute.type.key] ?? { type: 'string' }), ...(attribute.allowNull === true ? { nullable: true } : {}) };
      if (attribute.allowNull === false) required.push(field);
    }
    schemas[name] = { type: 'object', properties, required };
    const writable = Object.fromEntries(Object.entries(properties).filter(([field]) => field !== key));
    schemas[name + 'Create'] = { type: 'object', properties: writable, required: required.filter(field => field !== key), additionalProperties: false };
    schemas[name + 'Update'] = { type: 'object', properties: writable, minProperties: 1, additionalProperties: false };
    const body = suffix => ({ required: true, content: json(ref(name + suffix)) });
    const tags = [name];
    paths['/api/' + segment] = {
      get: { tags, summary: 'Получить список', responses: { 200: response('Список', array(ref(name))), 503: errors[503] } },
      post: { tags, summary: 'Создать запись', requestBody: body('Create'), responses: { 201: response('Создано', ref(name)), 400: errors[400], 409: errors[409], 503: errors[503] } },
      delete: { tags, summary: 'Удалить все записи коллекции', parameters: [{ name: 'confirm', in: 'query', required: true, schema: { type: 'string', enum: ['true'] } }], responses: { 200: response('Число удалённых записей', ref('DeleteResult')), 400: errors[400], 409: errors[409], 503: errors[503] } },
    };
    paths['/api/' + segment + '/{id}'] = {
      get: { tags, summary: 'Получить запись', parameters: [id], responses: { 200: response('Запись', ref(name)), 400: errors[400], 404: errors[404], 503: errors[503] } },
      put: { tags, summary: 'Обновить запись', parameters: [id], requestBody: body('Update'), responses: { 200: response('Запись', ref(name)), ...errors } },
      delete: { tags, summary: 'Удалить запись', parameters: [id], responses: { 204: response('Удалено'), ...errors } },
    };
  }
  schemas.SaleDetails = { allOf: [ref('Sale'), { type: 'object', properties: { car: ref('Car'), customer: ref('Customer'), manager: ref('Manager'), payments: array(ref('Payment')) } }] };
  for (const q of queries) {
    const item = ref(q.model ?? (q.path.endsWith('/balance') ? 'Balance' : 'ModelName'));
    paths['/api' + q.path.replace(':id', '{id}')] = { get: {
      tags: ['SQL-запросы'], summary: 'Получить связанные данные: ' + q.path, parameters: [id],
      responses: { 200: response('Результат', q.one ? item : array(item)), 400: errors[400], ...(q.one ? { 404: errors[404] } : {}), 503: errors[503] },
    } };
  }
  return swaggerJsdoc({ failOnErrors: true, apis: [], definition: {
    openapi: '3.0.3', info: { title: 'Автомобильный салон', version: '1.0.0' },
    servers: [{ url: '/' }], paths, components: { schemas },
  } });
}

module.exports = specification;
