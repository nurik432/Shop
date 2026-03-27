'use strict';

/**
 * Custom order routes — validate-stock endpoint
 */
module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/orders/validate-stock',
      handler: 'order.validateStock',
      config: {
        auth: false, // Public endpoint — no auth required for stock check
        policies: [],
        middlewares: [],
      },
    },
  ],
};
