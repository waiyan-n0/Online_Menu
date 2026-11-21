const shop = require('../models/shopData');
const { Msg,Encoder, Token } = require("../utils/helper");

const createShop = async (req, res, next) => {
    const { shopName, slug, tag, location, phones, socials, logoFile, username, password } = req.body;

    try {
        const shopExist = await shop.findOne({ slug });
        if (shopExist) {
            return next(new Error('Restaurant with this slug already exists!'));
        }

        const newShop = await shop.create({
            name: shopName,
            slug,
            tag,
            location,
            phone: phones,
            logo: logoFile,
            socialMedia: socials,
            adminUsername: username,
            adminPassword: password
        });

        Msg(res, `New shop (${shopName}) created successfully!`, newShop);
    } catch (err) {
        console.log(err);
        next(new Error('Failed to create shop'));
    }
};
const getAllShops = async (req, res, next) => {
    try {
        const all = await shop.find();
        if (!all || all.length === 0) {
            return next(new Error('No shops found.'));
        }
        Msg(res, 'All existing shops.', all);
    } catch (err) {
        console.error(err);
        next(new Error('Error getting all shops'));
    }
};
const getShopDetailsBySlug = async (req, res, next) =>{
    try{
        const slug = req.params.slug;
        const shopExist = await shop.findOne({slug});
        if(!shopExist){
            return next(new Error(`${slug} not found!`));
        }
        req.shop = shopExist;
        next();
        //Msg(res, 'Shop found.', shopExist);
    }catch(err){
        console.log('Error: ',err);
        next(new Error('Error getting shop details!'));
    }
}
const shopLogin = async (req, res, next) => {
    try {
        const { adminUsername, adminPassword } = req.body;

        const isExist = await shop.findOne({ adminUsername });
        if (!isExist) {
            return next(new Error('Credential Error(Wrong username or password)'));
        }

        const isMatch = await Encoder.compare(adminPassword, isExist.adminPassword);
        if (!isMatch) {
            return next(new Error('Wrong username or password'));
        }

        const currentUser = isExist.toObject();
        delete currentUser.adminPassword;

        const token = Token.make({ id: isExist._id.toString() });
        return Msg(res, 'Login Success!', { token });
    } catch (err) {
        return next(err);
    }
};
const updateShop = async(req,res,next) =>{
    try{
        const {slug} = req.params;
        const {tag,location,phone} = req.body;
        const isExist = await shop.findOne({slug: slug});
        if(!isExist){
            return next(new Error('Shop was not found!'));
        }
        const updatedShop = await shop.findOneAndUpdate(
            {slug: slug},
            {$set:{tag,location,phone}},
            {returnDocument: 'after', runValidators: true }
        );
        if(!updatedShop){
            return Msg(res, 'Shop was not found!',updatedShop);
        }
        Msg(res, 'Shop Profile Updated Successfully!');
    }catch(err){
        console.log('error: ',err);
        next(new Error('Error updating shop profile!'));
    }
}

module.exports = {
    createShop, getAllShops, getShopDetailsBySlug, shopLogin, updateShop
};