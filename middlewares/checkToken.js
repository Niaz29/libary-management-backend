const JWT = require('jsonwebtoken');
const User = require('../modules/User/User.model');

require('dotenv').config();

const checkToken = async (req, res, next) => {
    try {
        const { authorization } = req.headers;

        // Check if the Authorization header exists
        if (!authorization) {
            return res.status(401).json({ message: 'Unauthorized: No token provided.' });
        }

        // Extract the token from the Authorization header
        const token = authorization.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized: Invalid token format.' });
        }

        // Verify the token
        const decoded = JWT.verify(token, process.env.JWT_SECRET);

        // Fetch the user from the database
        const user = await User.findOne({
            _id: decoded.id,
            role: decoded.role,
            userName: decoded.userName
        });

        if (!user) {
            return res.status(401).json({ message: 'Unauthorized: User not found.' });
        }

        // Attach the user to req.user
        req.user = user;

        // Proceed to the next middleware
        next();
    } catch (error) {
        console.error('Error in checkToken middleware:', error.message);
        res.status(401).json({
            message: 'Unauthorized: Invalid or expired token.',
            error: error.message
        });
    }
};

module.exports = {
    checkToken
};
