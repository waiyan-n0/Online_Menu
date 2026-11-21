const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Encoder = {
    encode: (password) => bcryptjs.hashSync(password,10),
    compare: (plainPw,hashPw) => bcryptjs.compareSync(plainPw,hashPw),
}
const Token = {
    make: (payload) => jwt.sign(payload, process.env.JWT_SECRET_KEY, {expiresIn: '1d'}),
}

const Msg = (res, msg='', result={}) =>{
    return res.status(200).json({con:true, msg:msg, result:result});
}

module.exports = {
    Msg,Encoder,Token,
}