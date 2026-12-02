const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const upload = require('../middlewares/upload');
const { verifyToken, isSuperAdmin } = require('../utils/helper');

router.post('/login', shopController.adminLogin);
router.post('/shops/register', verifyToken, isSuperAdmin, upload.single('image'), shopController.createShop);
router.get('/shops', verifyToken, isSuperAdmin, shopController.getAllShops);
router.delete('/shops/:slug', verifyToken, isSuperAdmin, shopController.deleteShop);

module.exports = router;