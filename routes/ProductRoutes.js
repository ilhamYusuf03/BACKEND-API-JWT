// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/ProductControllers');
const authenticateJWT = require('../middleware/Auth'); // Import Middleware JWT

// Semua route di bawah ini akan dilindungi oleh authenticateJWT

// CREATE Product (POST /api/products)
router.post('/', authenticateJWT, productController.createProduct);

// READ ALL Products (GET /api/products)
router.get('/', authenticateJWT, productController.getAllProducts);

// READ ONE Product by Code (GET /api/products/:productCode)
router.get('/:productCode', authenticateJWT, productController.getProductByCode);

// UPDATE Product (PUT /api/products/:productCode)
router.put('/:productCode', authenticateJWT, productController.updateProduct);

// DELETE Product (DELETE /api/products/:productCode)
router.delete('/:productCode', authenticateJWT, productController.deleteProduct);

module.exports = router;