const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload');
const { verifyToken } = require('../utils/helper');
const menuController = require('../controllers/menuController');
const shopController = require('../controllers/shopController');

router.get('/:slug', shopController.getShopDetailsBySlug, menuController.getMainCategory, menuController.getSubCategory);
router.get('/:slug/:submenu', menuController.getMenuItem);

router.post('/login', shopController.shopLogin);
router.post('/:slug/create-cate', verifyToken, menuController.createCategory);
router.post('/:slug/:category/create-subCate', verifyToken, menuController.createSubCategory);
router.post('/:slug/:submenu/create-menu', verifyToken, upload.single('image'), menuController.createMenuItem);

router.patch('/:slug/update-shop', verifyToken, upload.single('image'), shopController.updateShop);

router.delete('/:slug/delete-category', verifyToken, menuController.deleteCategory);
router.delete('/:slug/delete-submenu', verifyToken, menuController.deleteSubCategory);
router.delete('/:slug/:submenu/delete-menu', verifyToken, menuController.deleteMenu);

module.exports = router;