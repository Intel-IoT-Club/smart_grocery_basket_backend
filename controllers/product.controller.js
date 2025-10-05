const productService = require('../services/product.service');
const asyncHandler = require('../utils/asyncHandler');

const handleCreateProduct = asyncHandler(async (req, res) => {
  const savedProduct = await productService.createProduct(req.body);
  res.status(201).json({
    success: true,
    data: savedProduct,
    message: 'Product created successfully'
  });
});

const handleGetProducts = asyncHandler(async (req, res) => {
  const { products, total, page, limit } = await productService.getAllProducts(req.query, req.query);
  res.status(200).json({
    success: true,
    data: products,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

const handleGetProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  res.status(200).json({ success: true, data: product });
});

const handleUpdateProduct = asyncHandler(async (req, res) => {
  const updatedProduct = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json({
    success: true,
    data: updatedProduct,
    message: 'Product updated successfully'
  });
});

const handleDeleteProduct = asyncHandler(async (req, res) => {
  const deletedProduct = await productService.deleteProduct(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
    data: deletedProduct
  });
});

module.exports = {
  handleCreateProduct,
  handleGetProducts,
  handleGetProductById,
  handleUpdateProduct,
  handleDeleteProduct,
};