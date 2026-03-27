'use strict';

/**
 * order router — default CRUD routes
 */
const { createCoreRouter } = require('@strapi/strapi').factories;
module.exports = createCoreRouter('api::order.order');
