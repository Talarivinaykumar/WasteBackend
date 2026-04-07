const Message = require('../models/Message');

// @desc    Get user messages
// @route   GET /api/v1/chat/:otherUserId
// @access  Private
const getMessages = async (req, res, next) => {
    try {
        const messages = await Message.find({
            $or: [
                { fromUserId: req.user._id, toUserId: req.params.otherUserId },
                { fromUserId: req.params.otherUserId, toUserId: req.user._id },
            ],
        }).sort('createdAt');

        res.json({ success: true, data: messages });
    } catch (error) {
        next(error);
    }
};

// @desc    Send a message
// @route   POST /api/v1/chat
// @access  Private
const sendMessage = async (req, res, next) => {
    const { toUserId, body, meta } = req.body;

    try {
        const message = await Message.create({
            fromUserId: req.user._id,
            toUserId,
            body,
            meta,
        });

        // Notify Recipient via Socket.io
        if (global.io) {
            global.io.to(toUserId.toString()).emit('newMessage', message);
        }

        res.status(201).json({ success: true, data: message });
    } catch (error) {
        next(error);
    }
};

const getConversations = async (req, res, next) => {
    try {
        // Find all messages for the current user
        const messages = await Message.find({
            $or: [{ fromUserId: req.user._id }, { toUserId: req.user._id }],
        }).sort('-createdAt').populate('fromUserId toUserId', 'name avatar email');

        const conversations = [];
        const seen = new Set();

        for (const msg of messages) {
            const otherUser = msg.fromUserId._id.toString() === req.user._id.toString() ? msg.toUserId : msg.fromUserId;
            const otherUserId = otherUser._id.toString();

            if (!seen.has(otherUserId)) {
                seen.add(otherUserId);
                conversations.push({
                    otherUser,
                    lastMessage: msg.body,
                    createdAt: msg.createdAt,
                    unread: 0, // Placeholder
                });
            }
        }

        res.json({ success: true, data: conversations });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getMessages,
    sendMessage,
    getConversations, // Added
};
