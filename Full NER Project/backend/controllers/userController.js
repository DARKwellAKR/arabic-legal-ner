const User = require('../models/User');
const Annotation = require('../models/Annotation');

// @desc    Get user dashboard stats
// @route   GET /api/user/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch user basic data
        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Fetch user annotations
        const annotations = await Annotation.find({ userId }).sort({ createdAt: -1 });

        // Calculate stats
        const totalAnnotations = annotations.length;
        
        let entitiesFound = 0;
        annotations.forEach(ann => {
            if (ann.tags && Array.isArray(ann.tags)) {
                // Count any tag that is not "O"
                const entityTags = ann.tags.filter(tag => tag !== 'O');
                // Roughly counting each B- tag as an entity, or just counting all non-O tokens
                // For simplicity we will just count all B- tags (which indicate start of an entity)
                const startTags = entityTags.filter(tag => tag && tag.startsWith('B-'));
                
                // If they don't strictly use BIO, just falling back to counting non-O as entities (could be tokens)
                if (startTags.length > 0) {
                    entitiesFound += startTags.length;
                } else if (entityTags.length > 0) {
                    // Fallback
                    entitiesFound += entityTags.length;
                }
            }
        });

        // Get recent activity (5 most recent texts)
        const recentActivity = annotations.slice(0, 5).map(ann => ({
            _id: ann._id,
            text: ann.text,
            createdAt: ann.createdAt,
            tagCount: ann.tags ? ann.tags.filter(t => t !== 'O').length : 0
        }));

        res.status(200).json({
            success: true,
            data: {
                totalAnnotations,
                entitiesFound,
                recentActivity,
                role: user.role,
                name: user.name
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard stats'
        });
    }
};
