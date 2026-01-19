const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        userName: {
            type: String,
            trim: true,
            min: [3, 'at least 3 character of admin name'],
            required: [true, 'user name is required '],
            unique: true
        },
        password: {
            type: String,
            min: [6, 'password should be minimum 6 length'],
            required: true
        },
        email: {
            type: String,
            required: [true, 'Email address is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/.+@.+\..+/, 'Must be a valid email address']
        },

        role: {
            type: String,
            enum: ['user', 'admin', 'superAdmin'],
            default: 'user'
        },
        reservations: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'book'
            }
        ]
    },
    { timestamps: true }
);

const User = mongoose.model('user', userSchema);

module.exports = User;
