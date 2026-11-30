const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const upload = require("../middlewares/upload");
const {verifyToken} = require('../utils/helper');

router.post('/shops/register',upload.single('image'), shopController.createShop);
router.get('/shops', shopController.getAllShops);
router.delete('/shops/:slug', verifyToken, shopController.deleteShop);

module.exports = router;