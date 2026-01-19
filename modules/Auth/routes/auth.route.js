const express = require('express');
const {
    signIn,
    changePassword,
    getUserByToken,
    signUp
} = require('../Controllers/Auth.controller');
const { checkToken } = require('../../../middlewares/checkToken');

const authRouter = express.Router();

authRouter.post('/signIn', signIn);
authRouter.post('/signUp', signUp);
authRouter.post('/changePassword', checkToken, changePassword);
authRouter.get('/getUserByToken', checkToken, getUserByToken);

module.exports = {
    authRouter
};
