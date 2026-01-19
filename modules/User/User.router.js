const express = require('express');

const { checkToken } = require('../../middlewares/checkToken');
const { createAdmin, getAllAdmins, deleteAdmin } = require('./User.controller');
const userRouter = express.Router();

userRouter.post('/createAdmin', checkToken, createAdmin);
userRouter.get('/getAllAdmins', checkToken, getAllAdmins);
userRouter.delete('/deleteAdmin', checkToken, deleteAdmin);

module.exports = {
    userRouter
};
