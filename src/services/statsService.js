/**
 * Stats Service - Dashboard analytics & charts
 */

const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Customer = require('../models/Customer');
const cacheService = require('./cacheService');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

class StatsService {
  /**
   * Get complete dashboard stats + charts data
   */
  async getDashboardStats() {
    const cached = await cacheService.get('stats:dashboard-full');
    if (cached) return cached;

    try {
      // Parallel totals
      const [
        totalOrders,
        totalProducts,
        totalCategories,
        totalCustomers,
        onlineUsers,
        ordersByStatus,
        lowStockCount,
        orders7d,
        revenue7d,
        topProducts,
        categorySales
      ] = await Promise.all([
        // Existing
        Order.countDocuments({ deletedAt: null }),
        Product.countDocuments({ isActive: true, deletedAt: null }),
        Category.countDocuments({ deletedAt: null }),
        Customer.countDocuments({ deletedAt: null }),
        cacheService.getOnlineUsers(),
        Order.aggregate([
          { $match: { deletedAt: { $exists: false } } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Product.countDocuments({ stock: { $lte: 5 }, deletedAt: null }),
        // Orders last 7 days
        Order.aggregate([
          { $match: {
            createdAt: { $gte: new Date(Date.now() - 7*24*60*60*1000), $lte: new Date() },
            deletedAt: { $exists: false }
          }},
          { $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }},
          { $sort: { _id: 1 } }
        ]),
        // Revenue last 7 days
        Order.aggregate([
          { $match: {
            createdAt: { $gte: new Date(Date.now() - 7*24*60*60*1000), $lte: new Date() },
            status: { $nin: ['cancelled'] },
            deletedAt: { $exists: false }
          }},
          { $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' }
          }},
          { $sort: { _id: 1 } }
        ]),
        // Top 5 products (by revenue last 30d)
        Order.aggregate([
          { $match: { createdAt: { $gte: new Date(Date.now() - 30*24*60*60*1000), deletedAt: { $exists: false } } }},
          { $unwind: '$items' },
          { $group: {
            _id: '$items.productId',
            name: { $first: '$items.name' },
            sales: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
          }},
          { $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product'
          }},
          { $addFields: { image: { $arrayElemAt: ['$product.image', 0] } } },
          { $project: { product: 0 } },
          { $sort: { revenue: -1 } },
          { $limit: 5 }
        ]),
        // Recent orders (last 5)
        Order.aggregate([
          { $match: { deletedAt: { $exists: false } } },
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          { $lookup: {
            from: 'customers',
            localField: 'customerId',
            foreignField: '_id',
            as: 'customer'
          }},
          { $addFields: { customerName: { $ifNull: [ { $arrayElemAt: ['$customer.username', 0] }, 'customerEmail' ] } } },
          { $project: {
            customerName: 1,
            status: 1,
            totalAmount: 1,
            items: { $size: '$items' },
            createdAt: 1
          }}
        ]),
        // Category sales pie (revenue %)
        Order.aggregate([
          { $match: { status: { $nin: ['cancelled'] } } },
          { $unwind: { path: '$items', preserveNullAndEmptyArrays: true } },
          { $lookup: {
            from: 'products',
            localField: 'items.productId',
            foreignField: '_id',
            as: 'product'
          }},
          { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
          { $group: {
            _id: '$product.category',
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
          }},
          { $sort: { revenue: -1 } },
          { $limit: 8 }
        ])
      ]);

      const stats = {
        // KPIs
        totalOrders,
        totalProducts,
        totalRevenue: await Order.aggregate([
          { $match: { status: { $nin: ['cancelled'] }, deletedAt: { $exists: false } } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]).then(a => a[0]?.total || 0),
        totalCategories,
        totalCustomers,
        onlineUsers: onlineUsers.total,
        pendingOrders: ordersByStatus.find(s => s._id === 'pending')?.count || 0,
        lowStockCount,
        // Charts
        orders7d,
        revenue7d,
        topProducts: topProducts.map(p => ({
          name: p.name,
          sales: p.sales,
          revenue: Math.round(p.revenue),
          image: p.image
        })),
        recentOrders: recentOrders.map(o => ({
          ...o,
          total: o.totalAmount,
          items: o.items,
          customerName: o.customerName || 'Customer',
          status: o.status,
          createdAt: o.createdAt
        })),
        categorySales: categorySales.map(c => ({
          category: c._id,
          revenue: Math.round(c.revenue),
          percentage: 0 // Frontend calc
        }))
      };

      // Fill ordersByStatus object
      stats.ordersByStatus = {};
      ordersByStatus.forEach(({ _id, count }) => {
        stats.ordersByStatus[_id] = count;
      });

      await cacheService.set('stats:dashboard-full', stats, 30); // 30s cache

      return stats;

    } catch (error) {
      logger.error('Stats aggregation error:', error);
      throw ApiError.internal('Failed to generate stats');
    }
  }
}

module.exports = new StatsService();
