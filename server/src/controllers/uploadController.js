
const cloudinary = require('../utils/cloudinary');

const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please select an image!'
            });
        }

        // Upload image buffer to Cloudinary
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: 'online-menu/menu-items',
                    resource_type: 'image'
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(req.file.buffer);
        });

        res.status(200).json({
            success: true,
            message: 'Image uploaded successfully!',
            image: {
                url: result.secure_url,
                public_id: result.public_id,
                format: result.format,
                width: result.width,
                height: result.height
            }
        });

    } catch (error) {
        console.error('Image upload error:', error);

        res.status(500).json({
            success: false,
            message: 'Image upload failed',
            error: error.message
        });
    }
};

module.exports = {
    uploadImage
};
