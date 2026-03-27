/**
 * Stats Routes
 */

const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const { validateQuery, paginationSchema } = require('../utils/validators');
const statsService = require('../services/statsService');
const ApiResponse = require('../utils/ApiResponse');

// Get dashboard stats (admin)
router.get('/', authenticate, authorize(['superadmin', 'admin', 'manager']), validateQuery(paginationSchema), async (req, res, next) => {
  try {
    const stats = await statsService.getDashboardStats();
    res.json(ApiResponse.success('Stats retrieved', stats));
  } catch (error) {
    next(error);
  }
});

// Get low stock products
router.get('/low-stock', authenticate, authorize(['superadmin', 'admin', 'manager']), async (req, res, next) => {
  try {
    const { Product } = require('../models/Product');
    const products = await Product.find({ stock: { $lte: 5 }, deletedAt: null }).select('name stock category image price').sort({ stock Ascending: 1 }).limit(20);
    res.json(ApiResponse.success('Low stock products', products));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
