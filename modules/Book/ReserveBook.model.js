const mongoose = require('mongoose');

const reserveBookSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user',
            required: true
        },
        bookId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'book',
            required: true
        },
        reservedAt: {
            type: Date,
            default: Date.now
        },
        returnBy: {
            type: Date,
            default: () => Date.now() + 3 * 24 * 60 * 60 * 1000 // 3 days from now
        },
        isReturned: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

const ReserveBook = mongoose.model('reserveBook', reserveBookSchema);

module.exports = ReserveBook;
