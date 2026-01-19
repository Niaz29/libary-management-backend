const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Book title is required'],
            trim: true
        },
        author: {
            type: String,
            required: [true, 'Author name is required'],
            trim: true
        },
        category: {
            type: String,
            required: [true, 'Category is required'],
            trim: true
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            maxlength: [500, 'Description must be at least 500 characters']
        },
        coverPhoto: {
            type: String, // URL to the image
            required: true,
            trim: true
        },
        availableCopies: {
            type: Number,
            required: true,
            min: [0, 'Available copies cannot be negative']
        },
        totalCopies: {
            type: Number,
            required: true,
            min: [1, 'Total copies should be at least 1']
        }
    },
    { timestamps: true }
);

const Book = mongoose.model('book', bookSchema);

module.exports = Book;
