const bcrypt = require('bcrypt');
const JWT = require('jsonwebtoken');
const User = require('../../User/User.model');

require('dotenv').config();

// signUp

const signUp = async (req, res) => {
    try {
        const { userName, password, email } = req.body;

        // Check if userName is already taken
        const existingUser = await User.findOne({ userName });
        if (existingUser) {
            return res.status(400).json({ message: 'User name is already taken.' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create the new user
        const newUser = new User({
            userName,
            password: hashedPassword,
            email
        });

        await newUser.save();

        // Generate JWT token
        const token = JWT.sign(
            {
                id: newUser._id,
                userName: newUser.userName,
                role: newUser.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' } // Token expiration time
        );

        // Set token in the response header
        res.set('Authorization', `Bearer ${token}`);

        // Respond with user data
        res.status(201).json({
            message: 'User created successfully.',
            user: {
                id: newUser._id,
                userName: newUser.userName,
                role: newUser.role,
                email: newUser.email
            }
        });
    } catch (error) {
        console.error('Error during sign-up:', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

const signIn = async (req, res) => {
    try {
        const { userName, password } = req.body;

        // Check if the user exists
        const user = await User.findOne({ userName });
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        // Generate JWT
        const token = JWT.sign(
            {
                id: user._id,
                userName: user.userName,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' } // Token expiration time
        );

        // Set token in the response header
        res.set('Authorization', `Bearer ${token}`);

        // Respond with user data
        res.status(200).json({
            message: 'Sign-in successful.',
            user: { id: user._id, userName: user.userName, role: user.role }
        });
    } catch (error) {
        console.error('Error during sign-in:', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
};

const getUserByToken = (req, res, next) => {
    try {
        console.log('Fetching user by token...');

        // Ensure req.user is available
        if (!req.user) {
            return res.status(401).json({
                status: 'NOT_OK',
                message: 'Unauthorized: No admin data available.'
            });
        }

        // Respond with admin data
        res.status(200).json({
            status: 'OK',
            user: {
                id: req.user._id,
                userName: req.user.userName,
                role: req.user.role
            }
        });
    } catch (error) {
        console.error('Error in getAdminByToken controller:', error.message);
        next(error); // Pass error to error-handling middleware
    }
};

const changePassword = async (req, res, next) => {
    try {
        const { oldPassword, newPassword } = req.body;

        // Validate input
        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                status: 'NOT_OK',
                message: 'Both oldPassword and newPassword are required.'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                status: 'NOT_OK',
                message: 'New password must be at least 6 characters long.'
            });
        }

        // Get the authenticated user from req.user (set by checkToken middleware)
        const user = req.user;

        // Check if old password matches the stored hash
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({
                status: 'NOT_OK',
                message: 'Old password is incorrect.'
            });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update the user's password in the database
        user.password = hashedPassword;
        await user.save();

        // Respond to the client
        res.status(200).json({
            status: 'OK',
            message: 'Password changed successfully.'
        });
    } catch (error) {
        console.error('Error in changePassword controller:', error.message);
        next(error); // Pass error to error-handling middleware
    }
};

module.exports = {
    signIn,
    signUp,
    changePassword,
    getUserByToken
};
