const express = require('express')
const router = express.Router()
const postController = require('../controllers/postController')
const verifyJWT = require('../middleware/verifyJWT')
const verifyRoles = require('../middleware/verifyRoles');
const upload = require('../middleware/upload');


router.use(verifyJWT)

router.route('/')
.get(postController.getAllPosts)
.post(
    upload.single('image'),
    postController.createNewPost
)
.patch(postController.updatePost)
.delete(postController.deletePost);

// LIKE / UNLIKE
router.patch(
   '/like/:id',
   postController.toggleLike
);

router.route('/:id')
.get(postController.getPostById)
.patch(postController.updatePost)
.delete(postController.deletePost);
   

router.delete(
    '/',
    verifyRoles('admin'),   
)
module.exports = router;