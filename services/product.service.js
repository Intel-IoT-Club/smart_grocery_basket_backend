const Product = require('../models/Product');

/**
 * Creates a new product in the database.
 * @param {object} productData - The data for the new product.
 * @returns {Promise<Document>} The saved product document.
 * @throws {Error} If a product with the same productId already exists.
 */
const createProduct = async (productData) => {
  const existingProduct = await Product.findOne({ productId: productData.productId });
  if (existingProduct) {
    const error = new Error('Product with this ID already exists');
    error.status = 409; // Conflict
    throw error;
  }
  const newProduct = new Product(productData);
  return await newProduct.save();
};

/**
 * Retrieves all products with filtering and pagination.
 * @param {object} filters - Query filters like category, inStock, search.
 * @param {object} pagination - Page and limit for pagination.
 * @returns {Promise<object>} An object containing products and pagination info.
 */
const getAllProducts = async (filters, pagination) => {
  const { category, inStock, search } = filters;
  const { page = 1, limit = 50 } = pagination;

  const filterQuery = {};
  if (category) filterQuery.category = category;
  if (inStock === 'true') filterQuery.stock = { $gt: 0 };
  if (search) filterQuery.$text = { $search: search };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const limitValue = parseInt(limit);

  const [products, total] = await Promise.all([
    Product.find(filterQuery).skip(skip).limit(limitValue).sort({ createdAt: -1 }),
    Product.countDocuments(filterQuery)
  ]);

  return { products, total, page: parseInt(page), limit: limitValue };
};

/**
 * Retrieves a single product by its ID.
 * @param {string} productId - The ID of the product.
 * @returns {Promise<Document>} The found product document.
 * @throws {Error} If the product is not found.
 */
const getProductById = async (productId) => {
  const product = await Product.findOne({ productId: productId.trim() });
  if (!product) {
    const error = new Error('Product not found');
    error.status = 404;
    throw error;
  }
  return product;
};

/**
 * Updates a product by its ID.
 * @param {string} productId - The ID of the product to update.
 * @param {object} updateData - The data to update the product with.
 * @returns {Promise<Document>} The updated product document.
 */
const updateProduct = async (productId, updateData) => {
  const updatedProduct = await Product.findOneAndUpdate(
    { productId: productId.trim() },
    updateData,
    { new: true, runValidators: true }
  );
  if (!updatedProduct) {
    const error = new Error('Product not found');
    error.status = 404;
    throw error;
  }
  return updatedProduct;
};

/**
 * Deletes a product by its ID.
 * @param {string} productId - The ID of the product to delete.
 * @returns {Promise<Document>} The deleted product document.
 */
const deleteProduct = async (productId) => {
  const deletedProduct = await Product.findOneAndDelete({ productId: productId.trim() });
  if (!deletedProduct) {
    const error = new Error('Product not found');
    error.status = 404;
    throw error;
  }
  return deletedProduct;
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};