const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    shopId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "shop",
        required: true
    },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "category",
        required: true
    },
    subCategoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "subCategory",
        required: true
    },
    name: {type: String, required: true},
    variants: [
        {
            option: { type: String, default: 'Standard', trim: true },
            price: { type: Number, required: true }
        }
    ],
    //description: {type: String, required: true},
    image: {
        url: {type: String, default: ''},
        public_id: {type: String, default: ''}
    },
}, {timestamps: true});

const menuItem = mongoose.model('menuItem', menuItemSchema);
module.exports = menuItem;