const bcrypt = require('bcrypt');
const User = require('./User.model');

const createAdmin = async (req, res) => {
    try {
        const { userName, password } = req.body;

        // Ensure the requester is a superAdmin
        if (req.user.role !== 'superAdmin') {
            return res.status(403).json({
                message: 'Access denied. Only superAdmin can create admins or superAdmins.'
            });
        }

        // Check if username already exists
        const existingUser = await User.findOne({ userName });
        if (existingUser) {
            return res.status(400).json({ message: 'User name already exists.' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create the new user
        const newUser = new User({ userName, password: hashedPassword, role: 'admin' });

        await newUser.save();

        res.status(201).json({
            message: `Admin ${req.user.userName} created admin  successfully`,
            newAdmin: newUser
        });
    } catch (error) {
        console.error('Error creating admin or superAdmin:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getAllAdmins = async (req, res) => {
    try {
        const { role } = req.user;

        // Ensure the requester has the right role
        if (role !== 'admin' && role !== 'superAdmin') {
            return res
                .status(403)
                .json({ message: 'Access denied. Only admin or superAdmin can view this data.' });
        }

        // Fetch all admin and superAdmin users
        const admins = await User.find({ role: { $in: ['admin', 'superAdmin'] } }).select(
            '-password'
        );

        res.status(200).json({ admins });
    } catch (error) {
        console.error('Error fetching admins:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteAdmin = async (req, res) => {
    try {
        const { adminId } = req.body;

        // Ensure the requester is a superAdmin
        if (req.user.role !== 'superAdmin') {
            return res
                .status(403)
                .json({ message: 'Access denied. Only superAdmin can delete admins.' });
        }

        // Find the admin user to delete
        const adminToDelete = await User.findById(adminId);

        if (!adminToDelete) {
            return res.status(404).json({ message: 'Admin not found.' });
        }

        // Ensure the user being deleted is an admin
        if (adminToDelete.role !== 'admin') {
            return res
                .status(400)
                .json({ message: 'Only users with the role of admin can be deleted.' });
        }

        // Delete the admin
        await User.findByIdAndDelete(adminId);

        res.status(200).json({ message: 'Admin deleted successfully.' });
    } catch (error) {
        console.error('Error deleting admin:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    createAdmin,
    getAllAdmins,
    deleteAdmin
};
