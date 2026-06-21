const User = require('../models/User');
const Annotation = require('../models/Annotation');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching users'
        });
    }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
    try {
        const { role, email } = req.body;
        
        const updateFields = {};
        if (role) updateFields.role = role;
        if (email) updateFields.email = email;

        const targetUser = await User.findById(req.params.id);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Role hierarchy enforcement for updates
        if (req.user.role === 'admin') {
            // Admins can only modify regular users
            if (targetUser.role !== 'user') {
                return res.status(403).json({
                    success: false,
                    message: 'Admins can only modify regular users'
                });
            }
            // Admins cannot elevate privileges
            if (role && role !== 'user') {
                return res.status(403).json({
                    success: false,
                    message: 'Admins cannot grant Admin or Super Admin roles'
                });
            }
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updateFields,
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            data: user,
            message: 'User updated successfully'
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating user'
        });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
    try {
        const targetUser = await User.findById(req.params.id);
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Role hierarchy enforcement for deletion
        if (req.user.role === 'admin' && targetUser.role !== 'user') {
            return res.status(403).json({
                success: false,
                message: 'Admins can only delete regular users'
            });
        }
        
        // Super admin cannot be deleted by anyone, including themselves (handled below)
        if (targetUser.role === 'super_admin' && req.user.role === 'super_admin' && targetUser.id !== req.user.id) {
           // Actually, a super admin CAN delete another super admin if we want, 
           // but traditionally we might block it. We will allow Super Admin to govern fully.
           // pass is python... JS doesn't need it.
        }

        // Prevent deleting yourself
        if (targetUser.id === req.user.id) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        const user = await User.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting user'
        });
    }
};

// @desc    Get platform statistics (real data)
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getStats = async (req, res) => {
    try {
        const totalUsers      = await User.countDocuments();
        const adminCount      = await User.countDocuments({ role: { $in: ['admin', 'super_admin'] } });
        const userCount       = await User.countDocuments({ role: 'user' });
        const totalAnnotations = await Annotation.countDocuments();

        // Entity type breakdown from stored annotations
        const entityAgg = await Annotation.aggregate([
            { $unwind: { path: '$entities', preserveNullAndEmptyArrays: false } },
            { $group: { _id: '$entities.type', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Annotations per month (last 7 months)
        const monthlyAgg = await Annotation.aggregate([
            {
                $group: {
                    _id: {
                        year:  { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
            { $limit: 7 }
        ]);

        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const monthlyData = monthlyAgg.map(m => ({
            name: months[m._id.month - 1],
            annotations: m.count
        }));

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                adminCount,
                userCount,
                totalAnnotations,
                entityBreakdown: entityAgg,
                monthlyData
            }
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ success: false, message: 'Error fetching stats' });
    }
};

// @desc    Search annotations by keyword (Jurisprudence Search)
// @route   GET /api/admin/search?q=keyword&type=PER
// @access  Private/Admin
exports.searchAnnotations = async (req, res) => {
    try {
        const { q, type } = req.query;
        if (!q || !q.trim()) {
            return res.status(400).json({ success: false, message: 'Search query is required' });
        }

        const filter = {
            text: { $regex: q.trim(), $options: 'i' },
            isPersonal: { $ne: true }  // admins don't see personal saves
        };

        if (type) {
            filter['entities.type'] = type;
        }

        const annotations = await Annotation.find(filter)
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .limit(50);

        res.status(200).json({ success: true, data: annotations });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ success: false, message: 'Error searching annotations' });
    }
};

// @desc    Search annotations belonging to the current user
// @route   GET /api/ner/search?q=keyword&type=PER
// @access  Private (any authenticated user)
exports.searchMyAnnotations = async (req, res) => {
    try {
        const { q, type } = req.query;
        if (!q || !q.trim()) {
            return res.status(400).json({ success: false, message: 'Search query is required' });
        }

        const filter = {
            userId: req.user.id,
            text: { $regex: q.trim(), $options: 'i' }
            // Users see all their own (personal + non-personal)
        };
        if (type) filter['entities.type'] = type;

        const annotations = await Annotation.find(filter)
            .sort({ createdAt: -1 })
            .limit(30);

        res.status(200).json({ success: true, data: annotations });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ success: false, message: 'Error searching annotations' });
    }
};
