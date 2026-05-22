const Post = require('../models/Post');
const asyncHandler = require('express-async-handler');

//@desc Get all posts
//@route GET /posts
//@access Private
const getAllPosts = asyncHandler(async(req, res) => {
   //Get all posts from mongodb
    const posts = await Post.find().populate('author', 'username email').lean()
    //if no post
    if(!posts?.length){
        return res.status(400).json({ message: 'No posts found'})
    }

    
    res.json(posts)
})

//@desc create new note
//@route POST /posts
//@access Private
const createNewPost = asyncHandler(async(req, res) => {
    const { title, content, tags } = req.body;

    //cloudinary image url
    const image = req.file?.path || '';

    if(!title || !content){
        return res.status(400).json({
            message: 'Title and content are required'
        });
    }
    //cehck for duplicate title
    const duplicate = await Post.findOne({ title })
                                .collation({ locale: 'en', strength: 2 })
                                .lean()
                                .exec()
     if (duplicate) {
        return res.status(409).json({ 
            message: 'Duplicate note title' 
        })
    }
    //create and store new post
    const post = await Post.create({
        title,
        content,
        tags,
        image,
        author: req.userId
    })
      

    if(post){
        return res.status(201).json({ 
            message: 'New Post created'
        })
    }else{
        return res.status(400).json({ 
            message: 'Invalid post data received' 
        })
    }
})

//@desc Update a post
//@route PATCH /posts
//@access Private
const updatePost = asyncHandler(async(req, res) => {
    const { id, title, content, tags, image } = req.body;

     // Confirm data
    if (!id || !title || !content) {
        return res.status(400).json({ 
            message: 'Title and content are required' 
        })
    }
    //confirm post exists to update
    const post = await Post.findById(id).exec();
    //admin can edit any post
    const isAdmin = req.removeListener.includes('admin');
    //owner can edit own post
    const isOwner = post.author.toString() === req.userId.toString();
    //deny if neither admin nor owner
    if(!isAdmin && !isOwner){
        return res.status(403).json({
            message: 'Forbidden'
        })
    }

    if(!post){
        return res.status(400).json({
            message: 'Post not found'
        });
    }
    const duplicate = await Post.findOne({ title })
                                .collation({ locale:'en',strength: 2 })
                                .lean()
                                .exec();
      // Allow updates to original post
    if (duplicate && duplicate?._id.toString() !== id) {
        return res.status(409).json({
            message: 'Duplicate post title'
        });
    }

    post.title = title;
    post.content = content;
    post.tags = tags;
    post.image = image;

    const updatedPost = await post.save();

    res.json({ 
        message: `${updatedPost.title} updated`
    });
});

//@desc delete a post
//@route DELETE /posts
//@access Private
//delete a post
const deletePost = asyncHandler(async(req, res) => {
    const { id } = req.body;

    // Confirm data
    if (!id) {
        return res.status(400).json({
            message: 'Post ID required'
        });
    }

    const post = await Post.findById(id).exec();

    if(!post){
        return res.status(400).json({
            message: 'Post not found'
        })
    }

  // admin can delete any post
const isAdmin = req.roles.includes('admin');

// owner can delete own post
const isOwner =
    post.author.toString() === req.userId.toString();

// deny access
if (!isAdmin && !isOwner) {

    return res.status(403).json({
        message: 'Forbidden'
    });
}
    await post.deleteOne();

    res.json({
        message: 'Post deleted'
    })
})

//get a single post
//@desc GET a post
//@route GET /posts/:id
//@access Private
const getPostById = asyncHandler(async (req, res) => {

    const post = await Post.findById(req.params.id)
        .populate("author", "username email")
        .lean();

    if (!post) {
        return res.status(404).json({
            message: "Post not found"
        });
    }

    res.json(post);
});

//@desc PATCH like/unlike
//@route PATCH /posts/like/:id
//@access Private
const toggleLike = asyncHandler(async(req, res) => {
    const {id} = req.params;
    const post = await Post.findById(id);

    if(!post){
        return res.status(404).json({
            message: 'Post not found'
        });
    }
    const alreadyLiked = post.likes.includes(req.userId);

    if(alreadyLiked){
        post.likes = post.likes.filter((userId) => 
        userId.toString() !== req.userId
      );
    }else{
        post.likes.push(req.userId);
    }
    await post.save();

    res.json({
        likesCount: post.likes.length,
        liked: !alreadyLiked
    })

})

module.exports = {
    getAllPosts,
    createNewPost,
    updatePost,
    deletePost,
    getPostById,
    toggleLike
};