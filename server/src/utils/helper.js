const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Encoder = {
    encode: (password) => bcryptjs.hashSync(password,10),
    compare: (plainPw,hashPw) => bcryptjs.compareSync(plainPw,hashPw),
}
const Token = {
    make: (payload) => jwt.sign(payload, process.env.JWT_SECRET_KEY, {expiresIn: '1d'}),
    verify: (token) => jwt.verify(token, process.env.JWT_SECRET_KEY),
}
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ con: false, msg: 'Missing or invalid token' });
    }
    const rawToken = authHeader.split(' ')[1]?.trim();
    try {
        req.user = Token.verify(rawToken);
        next();
    } catch (err) {
        return res.status(401).json({ con: false, msg: 'Token expired or invalid' });
    }
};

const isSuperAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'superAdmin') {
        return res.status(403).json({ con: false, msg: 'Admin access required' });
    }
    next();
};

const Msg = (res, msg='', result={}) =>{
    return res.status(200).json({con:true, msg:msg, result:result});
}

module.exports = {
    Msg,Encoder,Token, verifyToken, isSuperAdmin
}