const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const authMiddleware = require('../middleware/auth');

// Create a new post
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { content, media } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Post content is required' });
    }

    const newPost = new Post({
      author: req.user.id,
      content: content.trim(),
      media: media || '',
    });

    await newPost.save();

    const populatedPost = await Post.findById(newPost._id).populate(
      'author',
      'name avatar title school location'
    );

    res.status(201).json({ post: populatedPost });
  } catch (err) {
    console.error('Create post error:', err);
    res.status(500).json({ message: 'Server error creating post' });
  }
});

// Fetch all posts for home feed
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name avatar title school location')
      .populate('comments.user', 'name avatar title')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ posts });
  } catch (err) {
    console.error('Fetch posts error:', err);
    res.status(500).json({ message: 'Server error fetching posts' });
  }
});

// Toggle Like / Unlike on a post
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const userId = req.user.id;
    const likeIndex = post.likes.findIndex((id) => id.toString() === userId);

    if (likeIndex > -1) {
      // Already liked -> remove like
      post.likes.splice(likeIndex, 1);
    } else {
      // Not liked yet -> add like
      post.likes.push(userId);
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate('author', 'name avatar title school location')
      .populate('comments.user', 'name avatar title');

    res.json({ post: updatedPost });
  } catch (err) {
    console.error('Toggle like error:', err);
    res.status(500).json({ message: 'Server error toggling like' });
  }
});

// Add a comment to a post
router.post('/:id/comment', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.comments.push({
      user: req.user.id,
      text: text.trim(),
    });

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate('author', 'name avatar title school location')
      .populate('comments.user', 'name avatar title');

    res.json({ post: updatedPost });
  } catch (err) {
    console.error('Add comment error:', err);
    res.status(500).json({ message: 'Server error adding comment' });
  }
});

// Delete a post (author only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);

    res.json({ message: 'Post deleted successfully', postId: req.params.id });
  } catch (err) {
    console.error('Delete post error:', err);
    res.status(500).json({ message: 'Server error deleting post' });
  }
});

module.exports = router;
