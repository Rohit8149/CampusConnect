const express = require('express');
const router = express.Router();
const Connection = require('../models/Connection');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// Send a connection request
router.post('/request/:userId', authMiddleware, async (req, res) => {
  try {
    const receiverId = req.params.userId;
    const senderId = req.user.id;

    if (senderId === receiverId) {
      return res.status(400).json({ message: 'You cannot connect with yourself' });
    }

    const recipient = await User.findById(receiverId);
    if (!recipient) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if a connection or request already exists
    let existingConnection = await Connection.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId },
      ],
    });

    if (existingConnection) {
      if (existingConnection.status === 'accepted') {
        return res.status(400).json({ message: 'Already connected' });
      }
      if (existingConnection.status === 'pending') {
        return res.status(400).json({ message: 'Connection request already pending' });
      }
      // If rejected earlier, update status back to pending
      existingConnection.sender = senderId;
      existingConnection.receiver = receiverId;
      existingConnection.status = 'pending';
      await existingConnection.save();
      return res.json({ connection: existingConnection, message: 'Connection request sent' });
    }

    const newConnection = new Connection({
      sender: senderId,
      receiver: receiverId,
      status: 'pending',
    });

    await newConnection.save();
    res.status(201).json({ connection: newConnection, message: 'Connection request sent' });
  } catch (err) {
    console.error('Send connection request error:', err);
    res.status(500).json({ message: 'Server error sending request' });
  }
});

// Accept a connection request
router.put('/accept/:requestId', authMiddleware, async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.requestId);
    if (!connection) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    if (connection.receiver.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized to accept this request' });
    }

    connection.status = 'accepted';
    await connection.save();

    // Increment connection counter for both users
    await User.findByIdAndUpdate(connection.sender, { $inc: { connections: 1 } });
    await User.findByIdAndUpdate(connection.receiver, { $inc: { connections: 1 } });

    res.json({ connection, message: 'Connection request accepted' });
  } catch (err) {
    console.error('Accept connection error:', err);
    res.status(500).json({ message: 'Server error accepting request' });
  }
});

// Reject/Ignore a connection request
router.put('/reject/:requestId', authMiddleware, async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.requestId);
    if (!connection) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    if (connection.receiver.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    connection.status = 'rejected';
    await connection.save();

    res.json({ connection, message: 'Connection request ignored' });
  } catch (err) {
    console.error('Reject connection error:', err);
    res.status(500).json({ message: 'Server error rejecting request' });
  }
});

// Remove connection or cancel request
router.delete('/:userId', authMiddleware, async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const currentUserId = req.user.id;

    const connection = await Connection.findOneAndDelete({
      $or: [
        { sender: currentUserId, receiver: targetUserId },
        { sender: targetUserId, receiver: currentUserId },
      ],
    });

    if (connection && connection.status === 'accepted') {
      // Decrement connection counts
      await User.findByIdAndUpdate(currentUserId, { $inc: { connections: -1 } });
      await User.findByIdAndUpdate(targetUserId, { $inc: { connections: -1 } });
    }

    res.json({ message: 'Connection removed successfully' });
  } catch (err) {
    console.error('Remove connection error:', err);
    res.status(500).json({ message: 'Server error removing connection' });
  }
});

// Fetch my accepted connections
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const connections = await Connection.find({
      $or: [
        { sender: userId, status: 'accepted' },
        { receiver: userId, status: 'accepted' },
      ],
    })
      .populate('sender', 'name avatar title school location connections')
      .populate('receiver', 'name avatar title school location connections');

    // Format output to return the target friend profile for each connection
    const friends = connections.map((conn) => {
      const friendUser = conn.sender._id.toString() === userId ? conn.receiver : conn.sender;
      return {
        connectionId: conn._id,
        user: friendUser,
      };
    });

    res.json({ connections: friends });
  } catch (err) {
    console.error('Fetch connections error:', err);
    res.status(500).json({ message: 'Server error fetching connections' });
  }
});

// Fetch pending incoming requests
router.get('/requests', authMiddleware, async (req, res) => {
  try {
    const requests = await Connection.find({
      receiver: req.user.id,
      status: 'pending',
    }).populate('sender', 'name avatar title school location connections');

    res.json({ requests });
  } catch (err) {
    console.error('Fetch pending requests error:', err);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
});

// Check connection status with a specific user
router.get('/status/:userId', authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.params.userId;

    const connection = await Connection.findOne({
      $or: [
        { sender: currentUserId, receiver: targetUserId },
        { sender: targetUserId, receiver: currentUserId },
      ],
    });

    if (!connection) {
      return res.json({ status: 'none' });
    }

    if (connection.status === 'accepted') {
      return res.json({ status: 'accepted', connectionId: connection._id });
    }

    if (connection.status === 'pending') {
      if (connection.sender.toString() === currentUserId) {
        return res.json({ status: 'pending_sent', connectionId: connection._id });
      } else {
        return res.json({ status: 'pending_received', connectionId: connection._id });
      }
    }

    res.json({ status: 'none' });
  } catch (err) {
    console.error('Check status error:', err);
    res.status(500).json({ message: 'Server error checking connection status' });
  }
});

// Fetch suggested connection candidates
router.get('/suggestions', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all user IDs already connected or pending with current user
    const existingConnections = await Connection.find({
      $or: [{ sender: userId }, { receiver: userId }],
    });

    const excludedUserIds = new Set([userId]);
    existingConnections.forEach((conn) => {
      excludedUserIds.add(conn.sender.toString());
      excludedUserIds.add(conn.receiver.toString());
    });

    const suggestions = await User.find({
      _id: { $nin: Array.from(excludedUserIds) },
    })
      .select('name avatar title school location skills connections')
      .limit(12);

    res.json({ suggestions });
  } catch (err) {
    console.error('Fetch suggestions error:', err);
    res.status(500).json({ message: 'Server error fetching suggestions' });
  }
});

module.exports = router;
