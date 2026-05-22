const Joi = require('joi');

const jobQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(25),
  search: Joi.string().max(200).allow(''),
  location: Joi.string().max(100).allow(''),
  category: Joi.string().max(50).allow(''),
  type: Joi.string().allow(''),
  experience: Joi.string().allow(''),
  remote: Joi.string().valid('true', 'false').allow(''),
  suitableFor: Joi.string().allow(''),
  salaryMin: Joi.number().min(0).allow(''),
  postedAfter: Joi.date().iso().allow(''),
  sort: Joi.string().valid('newest', 'oldest', 'salary', 'relevance').default('newest'),
  newToday: Joi.string().valid('true', 'false').allow(''),
});

module.exports = { jobQuerySchema };
