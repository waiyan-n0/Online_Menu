const shop = require('../models/shopData');
const { Msg,Encoder, Token } = require("../utils/helper");
const cloudinary = require("../utils/cloudinary");

const createShop = async (req, res, next) => {
    let uploadedLogo = null;
    const { shopName, slug, tag, location, phones, socials, username, password } = req.body;
    const encodePw = Encoder.encode(password);
    try {
        const shopExist = await shop.findOne({ slug });
        if (shopExist) {
            return next(new Error('Restaurant with this slug already exists!'));
        }
        let image = {url: '', public_id: ''};
        if(req.file) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'online-menu/shops',
                        resource_type: 'image',
                    }, (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                stream.end(req.file.buffer);
            });
            uploadedLogo = result;
            image = {url: result.secure_url, public_id: result.public_id};
        }
        const newShop = await shop.create({
            name: shopName, slug, tag,
            location, phone: phones,
            image, socialMedia: socials,
            adminUsername: username,
            adminPassword: encodePw
        });
        Msg(res, `New shop (${shopName}) created successfully!`, newShop);
    } catch (err) {
        if(uploadedLogo){
            try{
                await cloudinary.uploader.destroy(uploadedLogo.public_id);
            }catch (deleteError) {
                console.error('Cloudinary cleanup error:', deleteError);
            }
        }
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
        const { username, password } = req.body;
        const isExist = await shop.findOne({ adminUsername: username });
        if (!isExist) {
            return next(new Error('Credential Error(Wrong username or password)'));
        }
        const isMatch = await Encoder.compare(password, isExist.adminPassword);
        if (!isMatch) {
            return next(new Error('Wrong username or password'));
        }

        const currentUser = isExist.toObject();
        delete currentUser.adminPassword;

        const token = Token.make({ id: isExist._id.toString() });
        return Msg(res, 'Login Success!', {token, slug: isExist.slug, name: isExist.name,});
    } catch (err) {
        return next(err);
    }
};
const updateShop = async (req, res, next) => {
    try {
        const { slug } = req.params;
        const { tag, location, phone, socialMedia, adminPassword } = req.body;

        const isExist = await shop.findOne({ slug: slug });
        if (!isExist) {
            return next(new Error('Shop was not found!'));
        }

        const setFields = {};
        if (tag !== undefined) setFields.tag = tag;
        if (location !== undefined) setFields.location = location;
        if (phone !== undefined) setFields.phone = phone;
        if (socialMedia !== undefined) setFields.socialMedia = socialMedia;

        if (typeof adminPassword === 'string' && adminPassword.trim().length > 0) {
            setFields.adminPassword = Encoder.encode(adminPassword.trim());
        }

        const updatedShop = await shop.findOneAndUpdate(
            { slug: slug },
            { $set: setFields },
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedShop) {
            return Msg(res, 'Shop was not found!', updatedShop);
        }

        return Msg(res, 'Shop Profile Updated Successfully!', updatedShop);
    } catch (err) {
        console.log('error: ', err);
        next(new Error('Error updating shop profile!'));
    }
};
const deleteShop = async (req, res, next) => {
    try {
        const identifier = req.params.slug;
        const deletedShop = await shop.findOneAndDelete({
            $or: [{ slug: identifier }, ...(identifier.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: identifier }] : [])],
        });

        if (!deletedShop) {
            return res.status(404).json({ con: false, msg: 'Shop not found!' });
        }

        if (deletedShop.image?.public_id) {
            try {
                await cloudinary.uploader.destroy(deletedShop.image.public_id);
            } catch (cloudinaryErr) {
                console.error('Cloudinary delete error:', cloudinaryErr);
            }
        }

        return Msg(res, 'Shop deleted successfully!', deletedShop);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    createShop, getAllShops, getShopDetailsBySlug, shopLogin, updateShop,
    deleteShop
};