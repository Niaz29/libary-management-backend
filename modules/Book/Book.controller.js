const User = require('../User/User.model');
const Book = require('./Book.model');
const ReserveBook = require('./reserveBook.model');

const addBook = async (req, res) => {
    try {
        const { user } = req; // Assuming userId is extracted from the token middleware
        const { title, author, category, availableCopies, totalCopies, description, coverPhoto } =
            req.body;

        // Check if the user exists
        const userDb = await User.findById(user._id);
        if (!userDb) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if the user has the necessary role
        if (!['admin', 'superAdmin'].includes(user.role)) {
            return res.status(403).json({ error: 'You are not authorized to create books' });
        }

        // Validate book details
        if (availableCopies > totalCopies) {
            return res.status(400).json({ error: 'Available copies cannot exceed total copies' });
        }

        // Create the book
        const book = new Book({
            title,
            author,
            category,
            availableCopies,
            totalCopies,
            description,
            coverPhoto
        });

        await book.save();

        res.status(201).json({ message: 'Book created successfully', book });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const reserveBook = async (req, res) => {
    try {
        const { bookId } = req.body;
        const { _id: userId } = req.user;

        // Validate user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check user's current reservations
        const userReservations = await ReserveBook.find({ userId, isReturned: false });
        if (userReservations.length >= 10) {
            return res
                .status(400)
                .json({ error: 'You cannot reserve more than 10 books at a time' });
        }

        // Validate book
        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }
        if (book.availableCopies <= 0) {
            return res.status(400).json({ error: 'No available copies to reserve' });
        }

        // Create reservation
        const reservation = new ReserveBook({
            userId,
            bookId,
            reservedAt: new Date(),
            returnBy: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days from now
        });

        // Update book availability
        book.availableCopies -= 1;
        await book.save();

        // Save reservation
        await reservation.save();

        res.status(201).json({ message: 'Book reserved successfully', reservation });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const markBookAsReturned = async (req, res) => {
    try {
        const { reservationId } = req.body;
        const adminId = req.user._id; // Assuming authentication middleware sets `req.user`

        // Check if the user is admin or superAdmin
        const admin = await User.findById(adminId);
        if (!['admin', 'superAdmin'].includes(admin.role)) {
            return res.status(403).json({ error: 'You are not authorized to perform this action' });
        }

        // Find the reservation
        const reservation = await ReserveBook.findById(reservationId);
        if (!reservation) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        // Update reservation to mark it as returned
        reservation.isReturned = true;
        await reservation.save();

        // Update the book's availableCopies
        const book = await Book.findById(reservation.bookId);
        if (book) {
            book.availableCopies += 1;
            await book.save();
        }

        res.status(200).json({ message: 'Book marked as returned', reservation });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getUserReservedBooks = async (req, res) => {
    try {
        const userId = req.user._id; // Assuming authentication middleware sets `req.user`

        const reservations = await ReserveBook.find({ userId, isReturned: false }).populate(
            'bookId',
            'title author category'
        );

        res.status(200).json({ reservations });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getAllReservations = async (req, res) => {
    try {
        const adminId = req.user._id; // Assuming authentication middleware sets `req.user`

        // Check if the user is admin or superAdmin
        const admin = await User.findById(adminId);
        if (!['admin', 'superAdmin'].includes(admin.role)) {
            return res.status(403).json({ error: 'You are not authorized to perform this action' });
        }

        const reservations = await ReserveBook.find()
            .populate('userId', 'userName email')
            .populate('bookId', 'title author category');

        res.status(200).json({ reservations });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    addBook,
    reserveBook,
    markBookAsReturned,
    getUserReservedBooks,
    getAllReservations
};
