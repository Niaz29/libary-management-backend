const express = require('express');
const { checkToken } = require('../../middlewares/checkToken');
const {
    addBook,
    reserveBook,
    markBookAsReturned,
    getUserReservedBooks,
    getAllReservations
} = require('./Book.controller');

const bookRouter = express.Router();

// router of book

bookRouter.post('/addBook', checkToken, addBook);
bookRouter.post('/reserveBook', checkToken, reserveBook);
bookRouter.patch('/markBookAsReturned', checkToken, markBookAsReturned);
bookRouter.get('/getUserReservedBooks', checkToken, getUserReservedBooks);
bookRouter.get('/getAllReservations', checkToken, getAllReservations);

module.exports = {
    bookRouter
};
