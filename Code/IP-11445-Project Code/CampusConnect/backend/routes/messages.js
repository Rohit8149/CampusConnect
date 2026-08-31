const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Connection = require('../models/Connection');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// Get all active conversation threads & connected contacts for current user
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.id;

    // 1. Fetch accepted connections
    const acceptedConnections = await Connection.find({
      $or: [
        { sender: currentUserId, status: 'accepted' },
        { receiver: currentUserId, status: 'accepted' },
      ],
    })
      .populate('sender', 'name avatar title school location')
      .populate('receiver', 'name avatar title school location');

    const connectedUsersMap = new Map();
    acceptedConnections.forEach((conn) => {
      const friend = conn.sender._id.toString() === currentUserId ? conn.receiver : conn.sender;
      connectedUsersMap.set(friend._id.toString(), {
        user: friend,
        lastMessage: null,
        unreadCount: 0,
        updatedAt: conn.updatedAt,
      });
    });

    // 2. Fetch all messages involving current user
    const messages = await Message.find({
      $or: [{ sender: currentUserId }, { receiver: currentUserId }],
    })
      .populate('sender', 'name avatar title school location')
      .populate('receiver', 'name avatar title school location')
      .sort({ createdAt: -1 });

    messages.forEach((msg) => {
      const isSender = msg.sender._id.toString() === currentUserId;
      const otherUser = isSender ? msg.receiver : msg.sender;
      const otherUserId = otherUser._id.toString();

      if (!connectedUsersMap.has(otherUserId)) {
        connectedUsersMap.set(otherUserId, {
          user: otherUser,
          lastMessage: msg.text,
          unreadCount: 0,
          updatedAt: msg.createdAt,
        });
      }

      const item = connectedUsersMap.get(otherUserId);
      if (!item.lastMessage) {
        item.lastMessage = msg.text;
        item.updatedAt = msg.createdAt;
      }
      if (!isSender && !msg.read) {
        item.unreadCount += 1;
      }
    });

    // Convert map to sorted array (most recent activity first)
    const conversations = Array.from(connectedUsersMap.values()).sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
    );

    res.json({ conversations });
  } catch (err) {
    console.error('Fetch conversations error:', err);
    res.status(500).json({ message: 'Server error fetching conversations' });
  }
});

// Fetch chat history between current user and target user
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: targetUserId },
        { sender: targetUserId, receiver: currentUserId },
      ],
    })
      .populate('sender', 'name avatar title')
      .populate('receiver', 'name avatar title')
      .sort({ createdAt: 1 });

    // Mark unread messages as read
    await Message.updateMany(
      { sender: targetUserId, receiver: currentUserId, read: false },
      { $set: { read: true } }
    );

    res.json({ messages });
  } catch (err) {
    console.error('Fetch chat history error:', err);
    res.status(500).json({ message: 'Server error fetching messages' });
  }
});

// Send a direct message to a target user
router.post('/:userId', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    const currentUserId = req.user.id;
    const targetUserId = req.params.userId;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text cannot be empty' });
    }

    const newMessage = new Message({
      sender: currentUserId,
      receiver: targetUserId,
      text: text.trim(),
    });

    await newMessage.save();

    const populatedMsg = await Message.findById(newMessage._id)
      .populate('sender', 'name avatar title')
      .populate('receiver', 'name avatar title');

    res.status(201).json({ message: populatedMsg });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ message: 'Server error sending message' });
  }
});

module.exports = router;
