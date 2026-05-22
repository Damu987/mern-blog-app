const Comment = require('../models/Comment');
const Post = require('../models/Post');
const asyncHandler = require('express-async-handler');

//@desc Create comment
//@route POST /comments
//@access Private
const createComment = asyncHandler(async(req, res) => {
    const { content, postId } = req.body;

    //validate
    if(!content || !postId){
        return res.status(400).json({
            message: 'Content and postId are required'
        });
    }

    //check post exists
    const post = await Post.findById(postId).exec();

    if(!post){
        return res.status(404).json({
            message: 'Post not found'
        });
    }

    //create comment
    const comment = await Comment.create({
        content,
        author: req.userId,
        post: postId
    });

    if(comment){
        res.status(201).json({
            message: 'Comment created'
        });
    }else{
        res.status(400).json({
            message: 'Invalid comment data'
        });
    }
});

//@desc Get comments by post
//@route GET /comments/:postId
//@access Private
const getCommentsByPost = asyncHandler(async(req, res) => {
    const { postId } = req.params;
    const comments = await Comment.find({
        post: postId
    }).populate('author', 'username email')
      .sort({ createdAt: -1})
      .lean();

      res.json(comments);
});

//@desc Delete comment
//@route DELETE /comments
//@access Private
const deleteComment = asyncHandler(async(req, res) => {
    const { id } = req.params;

    if(!id){
        return res.status(400).json({
            message:'Comment ID required'
        });
    }

    const comment = await Comment.findById(id).exec();

    if(!comment){
        return res.status(404).json({
            message: 'Comment not found'
        });
    }

    //only owner or admin
    if(comment.author.toString() !== req.userId && !req.roles.includes('Admin')){
        return res.status(403).json({
            message: 'Forbidden'
        })
    }

    await comment.deleteOne();

    res.json({
        message: 'Comment deleted'
    })
})

module.exports = {
    createComment,
    getCommentsByPost,
    deleteComment
}