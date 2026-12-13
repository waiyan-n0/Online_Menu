const shop = require('../models/shopData');
const Category = require('../models/category');
const subCategory = require('../models/subCategory');
const MenuItem = require('../models/menuItem');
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

const parseArrayField = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
        const trimmed = val.trim();
        if (!trimmed) return [];
        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            return trimmed.split(',').map((item) => item.trim()).filter(Boolean);
        }
    }
    return undefined;
};
const updateShop = async (req, res, next) => {
    let uploadedLogo = null;

    try {
        const { slug: currentSlug } = req.params;
        const {
            slug,
            name,
            tag,
            location,
            phone,
            socialMedia,
            adminUsername,
            adminEmail,
            email,
            adminPassword,
        } = req.body || {};

        const isExist = await shop.findOne({ slug: currentSlug });
        if (!isExist) {
            return next(new Error('Shop was not found!'));
        }

        const setFields = {};

        if (typeof name === 'string' && name.trim().length > 0) {
            setFields.name = name.trim();
        }

        if (typeof slug === 'string' && slug.trim().length > 0) {
            const cleanSlug = slug
                .trim()
                .toLowerCase()
                .replace(/\s+/g, '-');

            if (cleanSlug !== isExist.slug) {
                const slugExists = await shop.findOne({
                    slug: cleanSlug,
                    _id: { $ne: isExist._id },
                });
                if (slugExists) {
                    return next(new Error('This slug is already taken!'));
                }
                setFields.slug = cleanSlug;
            }
        }

        const nextAdminUsername =
            typeof adminUsername === 'string' && adminUsername.trim().length > 0
                ? adminUsername.trim()
                : typeof adminEmail === 'string' && adminEmail.trim().length > 0
                    ? adminEmail.trim()
                    : typeof email === 'string' && email.trim().length > 0
                        ? email.trim()
                        : '';

        if (nextAdminUsername) {
            setFields.adminUsername = nextAdminUsername;
        }

        if (tag !== undefined) setFields.tag = tag;
        if (location !== undefined) setFields.location = location;

        const parsedPhone = parseArrayField(phone);
        if (parsedPhone !== undefined) setFields.phone = parsedPhone;

        const parsedSocial = parseArrayField(socialMedia);
        if (parsedSocial !== undefined) setFields.socialMedia = parsedSocial;

        if (typeof adminPassword === 'string' && adminPassword.trim().length > 0) {
            setFields.adminPassword = Encoder.encode(adminPassword.trim());
        }

        if (req.file) {
            const result = await new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'online-menu/shops',
                        resource_type: 'image',
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                stream.end(req.file.buffer);
            });

            uploadedLogo = result;
            setFields.image = {
                url: result.secure_url,
                public_id: result.public_id,
            };
        }

        const updatedShop = await shop.findOneAndUpdate(
            { slug: currentSlug },
            { $set: setFields },
            { new: true, runValidators: true }
        );

        if (!updatedShop) {
            if (uploadedLogo?.public_id) {
                await cloudinary.uploader.destroy(uploadedLogo.public_id).catch(() => {});
            }
            return Msg(res, 'Shop was not found!', updatedShop);
        }

        if (uploadedLogo && isExist.image?.public_id && isExist.image.public_id !== uploadedLogo.public_id) {
            try {
                await cloudinary.uploader.destroy(isExist.image.public_id);
            } catch (deleteError) {
                console.error('Old logo Cloudinary cleanup error:', deleteError);
            }
        }

        return Msg(res, 'Shop Profile Updated Successfully!', updatedShop);
    } catch (err) {
        if (uploadedLogo?.public_id) {
            try {
                await cloudinary.uploader.destroy(uploadedLogo.public_id);
            } catch (deleteError) {
                console.error('Cloudinary rollback error:', deleteError);
            }
        }
        console.log('error: ', err);
        if (err?.code === 11000) {
            return next(new Error('Slug or admin username already exists!'));
        }
        next(new Error('Error updating shop profile!'));
    }
};
const deleteShop = async (req, res, next) => {
    try {
        const identifier = req.params.slug;
        const targetShop = await shop.findOne({
            $or: [{ slug: identifier }, ...(identifier.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: identifier }] : [])],
        });

        if (!targetShop) {
            return res.status(404).json({ con: false, msg: 'Shop not found!' });
        }

        const publicIdsToDelete = new Set();
        if (targetShop.image?.public_id) {
            publicIdsToDelete.add(targetShop.image.public_id);
        }
        
        const items = await MenuItem.find({ shopId: targetShop._id });
        for (const item of items) {
            if (item.image?.public_id) publicIdsToDelete.add(item.image.public_id);
        }
        await MenuItem.deleteMany({ shopId: targetShop._id });
        await subCategory.deleteMany({ shopId: targetShop._id });
        await Category.deleteMany({ shopId: targetShop._id });

        if (publicIdsToDelete.size > 0) {
            const results = await Promise.allSettled(
                Array.from(publicIdsToDelete).map((publicId) =>
                    cloudinary.uploader.destroy(publicId)
                )
            );
            results.forEach((outcome) => {
                if (outcome.status === 'rejected') {
                    console.error('Cloudinary delete error:', outcome.reason);
                }
            });
        }

        const deletedShop = await shop.findByIdAndDelete(targetShop._id);
        return Msg(res, 'Shop and all related data deleted successfully!', deletedShop);
    } catch (err) {
        next(err);
    }
};

const adminLogin = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const expectedUser = process.env.SUPER_ADMIN || 'admin';
        const expectedPass = process.env.SUPER_ADMIN_PASS;

        if (!expectedPass || username !== expectedUser || password !== expectedPass) {
            return res.status(401).json({ con: false, msg: 'Invalid admin credentials' });
        }
        const token = Token.make({role: 'superAdmin', username: expectedUser,});
        return Msg(res, 'Admin login successful', { token });
    } catch (err) {
        cosole.log('error login admin access: ',err);
        next(err);
    }
};
module.exports = {
    createShop, getAllShops, getShopDetailsBySlug, shopLogin,
    updateShop, deleteShop, adminLogin,
};