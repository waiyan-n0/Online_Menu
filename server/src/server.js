require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cloudinary = require('./utils/cloudinary');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URL = process.env.MONGODB_URL || process.env.MONGODB_URI;

const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({ con: true, msg: 'Online Menu API is running' });
});

app.use('/menu', require('./routes/menuRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

app.use((err, req, res, next) => {
    const statusCode = err.status || err.statusCode || 400;
    res.status(statusCode).json({ con: false, msg: err.message || 'Server error' });
});

if (!MONGODB_URL) {
    console.error('Missing MONGODB_URL environment variable');
    process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('MongoDB Connected');
        app.listen(PORT, () => {
            console.log(`Server started on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('database connection error', err);
        process.exit(1);
    });