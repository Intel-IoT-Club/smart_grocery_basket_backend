const Cart = require('../models/Cart');

/**
 * Finds a cart by session ID. If it doesn't exist, it creates a new one.
 * This ensures every user session has a corresponding cart document.
 * @param {string} sessionId - The user's session ID.
 * @returns {Promise<Document>} The cart document.
 */
const findOrCreateCart = async (sessionId) => {
    let cart = await Cart.findOne({ sessionId });
    if (!cart) {
        cart = await Cart.create({ sessionId, items: [] });
    }
    return cart;
};

const addItemToCart = async (sessionId, productDetails) => {
    const cart = await findOrCreateCart(sessionId);
    const { productId, quantity, name, price, image } = productDetails;

    const existingItem = cart.items.find(item => item.productId === productId);

    if (existingItem) {
        // If item exists, increment its quantity
        existingItem.quantity += quantity;
    } else {
        // Otherwise, add it as a new item
        cart.items.push({ productId, name, price, image, quantity });
    }
    return await cart.save();
};

const removeItemFromCart = async (sessionId, productId) => {
    const cart = await findOrCreateCart(sessionId);
    cart.items = cart.items.filter(item => item.productId !== productId);
    return await cart.save();
};

const updateItemQuantity = async (sessionId, productId, quantity) => {
    if (quantity <= 0) {
        return await removeItemFromCart(sessionId, productId);
    }
    const cart = await findOrCreateCart(sessionId);
    const itemToUpdate = cart.items.find(item => item.productId === productId);
    if (itemToUpdate) {
        itemToUpdate.quantity = quantity;
    }
    return await cart.save();
};

const clearCart = async (sessionId) => {
    const cart = await findOrCreateCart(sessionId);
    cart.items = [];
    return await cart.save();
};

module.exports = {
    findOrCreateCart,
    addItemToCart,
    removeItemFromCart,
    updateItemQuantity,
    clearCart,
};