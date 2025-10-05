const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { validateRequiredFields } = require('../middleware');

// Get the cart for a session
router.get('/:sessionId', cartController.handleGetCart);

// Add an item to the cart
router.post('/:sessionId/items', validateRequiredFields(['productId', 'quantity']), cartController.handleAddItem);

// Remove an item from the cart
router.delete('/:sessionId/items/:productId', cartController.handleRemoveItem);

// Update an item's quantity in the cart
router.put('/:sessionId/items/:productId', validateRequiredFields(['quantity']), cartController.handleUpdateItemQuantity);

// Clear all items from the cart
router.delete('/:sessionId/items', cartController.handleClearCart);

module.exports = router;