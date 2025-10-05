const cartService = require('../services/cart.service');
const productService = require('../services/product.service'); // We need this to get product details
const asyncHandler = require('../utils/asyncHandler');

const handleGetCart = asyncHandler(async (req, res) => {
    const cart = await cartService.findOrCreateCart(req.params.sessionId);
    res.status(200).json({ success: true, data: cart.items });
});

const handleAddItem = asyncHandler(async (req, res) => {
    const { sessionId } = req.params;
    const { productId, quantity } = req.body;

    // 1. Fetch the product details to ensure price and name are correct
    const product = await productService.getProductById(productId);

    // 2. Prepare the item details for the cart service
    const itemDetails = {
        productId: product.productId,
        name: product.name,
        price: product.mrpPrice,
        image: product.image,
        quantity,
    };
    const updatedCart = await cartService.addItemToCart(sessionId, itemDetails);
    res.status(200).json({ success: true, data: updatedCart });
});

const handleRemoveItem = asyncHandler(async (req, res) => {
    const { sessionId, productId } = req.params;
    const updatedCart = await cartService.removeItemFromCart(sessionId, productId);
    res.status(200).json({ success: true, data: updatedCart });
});

const handleUpdateItemQuantity = asyncHandler(async (req, res) => {
    const { sessionId, productId } = req.params;
    const { quantity } = req.body;
    const updatedCart = await cartService.updateItemQuantity(sessionId, productId, quantity);
    res.status(200).json({ success: true, data: updatedCart });
});

const handleClearCart = asyncHandler(async (req, res) => {
    const { sessionId } = req.params;
    const updatedCart = await cartService.clearCart(sessionId);
    res.status(200).json({ success: true, data: updatedCart });
});

module.exports = {
    handleGetCart,
    handleAddItem,
    handleRemoveItem,
    handleUpdateItemQuantity,
    handleClearCart,
};