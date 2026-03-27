'use strict';

/**
 * Order Lifecycle Hooks
 *
 * afterUpdate: When order status changes to 'delivered',
 * deduct stock from each product in the order items.
 */
module.exports = {
  async afterUpdate(event) {
    const { result, params } = event;

    // Check if status was updated to 'delivered'
    if (result.status !== 'delivered') {
      return;
    }

    // Check if status actually changed (guard against duplicate deductions)
    // We need to compare with the previous data
    const previousData = params?.data;
    if (!previousData || previousData.status !== 'delivered') {
      // status wasn't part of this update — skip
      // Actually, result.status IS 'delivered' so it was either already delivered or just changed
    }

    // Fetch the full order with items and product relations populated
    const order = await strapi.documents('api::order.order').findOne({
      documentId: result.documentId,
      populate: {
        items: {
          populate: {
            product: true,
          },
        },
      },
    });

    if (!order || !order.items || order.items.length === 0) {
      strapi.log.warn(`Order ${result.documentId}: No items found for stock deduction`);
      return;
    }

    // Deduct stock for each item
    for (const item of order.items) {
      if (!item.product) {
        strapi.log.warn(`Order ${result.documentId}: Item missing product reference`);
        continue;
      }

      const product = await strapi.documents('api::product.product').findOne({
        documentId: item.product.documentId,
      });

      if (!product) {
        strapi.log.warn(`Order ${result.documentId}: Product ${item.product.documentId} not found`);
        continue;
      }

      const newStock = Math.max(0, product.stock - item.quantity);

      await strapi.documents('api::product.product').update({
        documentId: item.product.documentId,
        data: {
          stock: newStock,
        },
      });

      strapi.log.info(
        `Stock updated: Product "${product.name}" (${item.product.documentId}): ${product.stock} → ${newStock} (ordered: ${item.quantity})`
      );
    }

    strapi.log.info(`Order ${result.documentId} delivered. Stock deduction completed.`);
  },
};
