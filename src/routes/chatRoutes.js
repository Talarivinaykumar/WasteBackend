const express = require('express');
const router = express.Router();
const { getMessages, sendMessage, getConversations } = require('../controllers/chatController');
const { protect } = require('../middlewares/auth');

router.route('/').post(protect, sendMessage).get(protect, getConversations);
router.route('/:otherUserId').get(protect, getMessages);

module.exports = router;
