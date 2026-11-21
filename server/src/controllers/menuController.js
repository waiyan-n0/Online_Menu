const shop = require('../models/shopData');
const Category = require('../models/category');
const subCategory = require('../models/subCategory');
const MenuItem = require('../models/menuItem');
const {Msg} = require('../utils/helper');
const cloudinary = require('../utils/cloudinary');

const createCategory = async (req, res, next) => {
    try{
        const {slug} = req.params;
        const {category}= req.body;
        const shopExist = await shop.findOne({ slug });
        if(!shopExist) {
            return next(new Error('Shop not found!'));
        }
        const cateExist = await Category.findOne({name: category});
        if(cateExist){
           return next(new Error('Category already exists!'));
        }
        const newCategory = await Category.create({
            shopId: shopExist.id,
            name: category
        });
        Msg(res, 'Category created successfully', newCategory);
    }catch(err){
        next(new Error('Failed to create category!'));
    }
}
const getMainCategory = async (req, res, next) => {
    try {
        const categories = await Category.find({ shopId: req.shop._id });
        req.categories = categories;
        next();
    } catch (err) {
        console.log('Error: ', err);
        next(new Error('Error getting categories!'));
    }
};

const createSubCategory = async (req, res, next) => {
    try {
        const { slug, category } = req.params;
        const { name } = req.body;

        const shopExist = await shop.findOne({ slug });
        if (!shopExist) {
            return next(new Error('Shop not found!'));
        }

        const categoryExist = await Category.findOne({
            shopId: shopExist._id,
            name: { $regex: new RegExp(`^${category}$`, 'i') }
        });

        if (!categoryExist) {
            return next(new Error(`Category "${category}" not found under this shop!`));
        }

        const subCategoryExist = await subCategory.findOne({
            categoryId: categoryExist._id,
            name: { $regex: new RegExp(`^${name}$`, 'i') }
        });

        if (subCategoryExist) {
            return next(new Error('Subcategory already exists!'));
        }

        const newSubCategory = await subCategory.create({
            shopId: shopExist._id,
            categoryId: categoryExist._id,
            name: name,
        });

        Msg(res, 'Subcategory created successfully', newSubCategory);
    } catch (err) {
        console.error('Error creating subcategory:', err);
        next(new Error('Error creating sub category'));
    }
}
const getSubCategory = async (req, res, next) => {
    try {
        const categories = req.categories;
        const subCategories = await subCategory.find({ shopId: req.shop.id });

        const fullMenuData = {
            shop: req.shop,
            category: categories,
            subCategory: subCategories
        };

        Msg(res, 'Menu data found successfully.', fullMenuData);
    } catch (err) {
        console.log('Error: ', err);
        next(new Error('Error getting subcategories!'));
    }
};

const createMenuItem = async (req, res, next) => {
    let uploadedImage = null;
    try {
        const { slug, submenu } = req.params;
        const { name, variants } = req.body;
        if (!name || !variants) {
            return next(new Error('Name and pricing variants are required!'));
        }
        let parsedVariants;
        try {
            parsedVariants = (typeof variants === 'string' ? JSON.parse(variants) : variants);
        } catch {
            return next(new Error('Invalid variants format!'));
        }
        if (!Array.isArray(parsedVariants) || parsedVariants.length === 0) {
            return next(new Error('At least one pricing variant is required!'));
        }

        parsedVariants = parsedVariants.map(v => ({
            option: v.option && v.option.trim() !== ''
                ? v.option.trim()
                : 'Standard',
            price: Number(v.price)
        }));

        if (parsedVariants.some(v => !Number.isFinite(v.price) || v.price < 0)) {
            return next(new Error('Please provide valid variant prices!'));
        }
        const shopExist = await shop.findOne({ slug });
        if (!shopExist) {
            return next(new Error('Shop not found!'));
        }
        const decodedSubmenu = decodeURIComponent(submenu);
        const menuExist = await subCategory.findOne({
            shopId: shopExist._id,
            name: {
                $regex: new RegExp(`^${decodedSubmenu.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
            }
        });
        if (!menuExist) {
            return next(new Error('Subcategory not found!'));
        }
        let image = {url: '', public_id: ''};

        if (req.file) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'online-menu/menu-items',
                        resource_type: 'image'
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                stream.end(req.file.buffer);
            });

            uploadedImage = result;
            image = {
                url: result.secure_url,
                public_id: result.public_id
            };
        }

        const newItem = await MenuItem.create({
            shopId: shopExist._id,
            categoryId: menuExist.categoryId,
            subCategoryId: menuExist._id,
            name: name.trim(),
            variants: parsedVariants,
            image
        });

        Msg(res, 'Menu created successfully!', newItem);
    } catch (err) {
        if (uploadedImage) {
            try {
                await cloudinary.uploader.destroy(uploadedImage.public_id);
            } catch (deleteError) {
                console.error('Cloudinary cleanup error:', deleteError);
            }
        }
        console.error('Create menu item error:', err);
        next(err);
    }
};
const getMenuItem = async (req, res, next) =>{
    try{
        const {slug, submenu} = req.params;
        const shopExist = await shop.findOne({slug});
        if(!shopExist){
            return next(new Error('Shop not found!'));
        }
        const menuExist = await subCategory.findOne({
            shopId: shopExist.id,
            name: { $regex: new RegExp(`^${submenu}$`, 'i') }
        });
        if(!menuExist){
            return next(new Error(`${submenu} not found!`));
        }
        const getAllMenu = await MenuItem.find({
            subCategoryId: menuExist.id
        });
        Msg(res,'All Menu', getAllMenu);
    }catch(err){
        console.log('err: ',err);
        next(new Error('Error getting menu items!'));
    }
}

const deleteSubCategory = async(req, res, next) =>{
    try{
        const {slug} = req.params;
        const { id } = req.body;
        const shopExist =await shop.findOne({slug: slug});
        if(!shopExist){
            return next(new Error('Error deleting! Shop not found!'));
        }
        const isExist = await subCategory.findById(id);
        if(!isExist){
            return next(new Error('Error deleting! Category not found!'));
        }
        await MenuItem.deleteMany({ subCategoryId: id });
        const deleted = await subCategory.deleteOne({_id: id});
        if(!deleted){
            return next(new Error('Error deleting menu!'));
        }
        Msg(res,'Deleted sub category!', deleted);
    }catch(err){
        console.log('Error deleting category: ',err);
        next(new Error('Error deleting category'));
    }
}
const deleteCategory = async(req, res, next) =>{
    try{
        const { id } = req.body;
        const {slug} = req.params;
        const shopExist = await shop.findOne({slug: slug});
        if(!shopExist){
            return next(new Error('Shop not found!'));
        }
        const isExist = await Category.findById(id);
        if(!isExist){
            return next(new Error('Error deleting! Category not found!'));
        }
        const subcategories = await subCategory.find({categoryId: id});
        const subIds = subcategories.map(sub=> sub.id);
        if (subIds.length > 0) {
            await MenuItem.deleteMany({ subCategoryId: { $in: subIds } });
        }
        await subCategory.deleteMany({ categoryId: id });

        const deleted = await Category.deleteOne({_id: id});
        if(!deleted){
            return next(new Error('Error deleting Category!'));
        }
        Msg(res,'Category Deleted!', deleted);
    }catch(err){
        console.log('Error deleting Category: ',err);
        next(new Error('Error deleting Category'));
    }
}
const deleteMenu = async (req, res, next) => {
    try {
        const { id } = req.body;
        const { slug } = req.params;
        if (!id) {
            return next(new Error('Menu item ID is required!'));
        }
        const shopExist = await shop.findOne({ slug });
        if (!shopExist) {
            return next(new Error('Shop not found!'));
        }

        const menuItem = await MenuItem.findOne({_id: id, shopId: shopExist._id});
        if (!menuItem) {
            return next(new Error('Menu item not found!'));
        }

        if (menuItem.image?.public_id) {
            try {
                const result = await cloudinary.uploader.destroy(menuItem.image.public_id, { resource_type: 'image' });
                if (result.result !== 'ok' && result.result !== 'not found') {
                    console.error('Cloudinary deletion result:', result);
                }
            } catch (imgErr) {
                console.error('Could not delete image from Cloudinary:', imgErr.message);
            }
        }
        await MenuItem.deleteOne({ _id: menuItem._id });
        Msg(res, 'Deleted menu successfully!', menuItem);
    } catch (err) {
        console.error('Error deleting menu:', err);
        next(err);
    }
};

module.exports = {
    createCategory, getMainCategory,
    createSubCategory, getSubCategory,
    createMenuItem, getMenuItem,
    deleteMenu, deleteSubCategory, deleteCategory
}