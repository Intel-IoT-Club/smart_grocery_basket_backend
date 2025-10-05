const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    image: String
}, { _id: false }); // _id is not needed for sub-documents here

const CartSchema = new mongoose.Schema({
    // This ID links the cart to the guest session or a logged-in user's temporary session.
    sessionId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    // This can be added when a guest user logs in, linking their cart to their account.
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true
    },
    items: [ItemSchema],
    // Automatically calculate the total price and quantity
    totalQuantity: {
        type: Number,
        default: 0
    },
    totalPrice: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Middleware to recalculate totals before saving
CartSchema.pre('save', function(next) {
    this.totalQuantity = this.items.reduce((total, item) => total + item.quantity, 0);
    this.totalPrice = this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    next();
});

module.exports = mongoose.model('Cart', CartSchema);