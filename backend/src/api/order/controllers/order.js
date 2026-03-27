'use strict';

/**
 * order controller
 */
const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::order.order', ({ strapi }) => ({
  /**
   * POST /api/orders/validate-stock
   * Validates stock availability for order items before placing an order.
   *
   * Body: { items: [{ product: number, quantity: number }, ...] }
   * Response: { available: boolean, unavailable: [...] }
   */
  async validateStock(ctx) {
    const { items } = ctx.request.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return ctx.badRequest('Items array is required');
    }

    const unavailable = [];

    for (const item of items) {
      if (!item.product || !item.quantity) {
        return ctx.badRequest('Each item must have product (id) and quantity');
      }

      const product = await strapi.documents('api::product.product').findOne({
        documentId: String(item.product),
      });

      if (!product) {
        unavailable.push({
          product: item.product,
          reason: 'Product not found',
          requested: item.quantity,
          available: 0,
        });
        continue;
      }

      if (product.stock < item.quantity) {
        unavailable.push({
          product: item.product,
          name: product.name,
          reason: 'Insufficient stock',
          requested: item.quantity,
          available: product.stock,
        });
      }
    }

    return ctx.send({
      available: unavailable.length === 0,
      unavailable,
    });
  },

  /**
   * Override create to generate public ID automatically
   */
  async create(ctx) {
    // Generate a unique public order ID: ORD-YYYYMMDD-XXXXX
    const now = new Date();
    const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
    const idPublic = `ORD-${datePart}-${randomPart}`;

    // Inject id_public into request body
    if (ctx.request.body.data) {
      ctx.request.body.data.id_public = idPublic;
    } else {
      ctx.request.body.data = { id_public: idPublic };
    }

    // Call the default create
    const response = await super.create(ctx);
    return response;
  },
}));
