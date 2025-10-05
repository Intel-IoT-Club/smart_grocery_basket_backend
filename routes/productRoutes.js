const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { validateRequiredFields } = require('../middleware');

// Define routes and link them to controller functions
router.post(
  '/',
  validateRequiredFields(['productId', 'name', 'mrpPrice', 'stock']),
  productController.handleCreateProduct
);
router.get('/', productController.handleGetProducts);
router.get('/:id', productController.handleGetProductById);
router.put('/:id', productController.handleUpdateProduct);
router.delete('/:id', productController.handleDeleteProduct);

module.exports = router;