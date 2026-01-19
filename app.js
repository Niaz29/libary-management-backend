// external module imports
const express = require('express');
const app = express();
const cors = require('cors'); // cors

const { authRouter } = require('./modules/Auth/routes/auth.route');
const { userRouter } = require('./modules/User/User.router');
const { bookRouter } = require('./modules/Book/Book.router');

require('dotenv').config(); // req for access dot env file

// application level middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// case sensitive routing
app.enable('case sensitive routing');

// home route
app.get('/', (req, res) => {
    res.send('home route');
});

// user router
app.use('/user', userRouter);

// auth router
app.use('/auth', authRouter);

// book router

app.use('/book', bookRouter);

// not found any route error : 404
app.use((req, res, next) => {
    const error = new Error('Not found');
    error.status = 404;
    console.log('no route found');
    res.send(error);
});

// final error handling  middleware error : 500

app.use((error, req, res, next) => {
    console.log('last middleware');
    res.status(error.status || 500).json({
        error: true,
        message: error.message
    });
});

module.exports = app;
