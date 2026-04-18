const Feedback = require('../models/Feedback');

exports.createFeedback = async (req, res) => {
    try {
        const { courseName, instructorName, rating, comments } = req.body;
        
        // Assume req.user is set by protection middleware
        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const feedback = new Feedback({
            user: req.user._id,
            courseName,
            instructorName,
            rating,
            comments
        });

        const createdFeedback = await feedback.save();
        res.status(201).json(createdFeedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getFeedbacks = async (req, res) => {
    try {
        // Fetch feedbacks, sorted by newest
        const feedbacks = await Feedback.find({}).populate('user', 'firstName lastName email').sort({ createdAt: -1 });
        res.json(feedbacks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
