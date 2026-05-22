const express = require('express');
const router = express.Router();

const commentController = require('../controllers/commentController');
const verifyJWT = require('../middleware/verifyJWT');

router.use(verifyJWT);

router.route('/')
    .post(commentController.createComment)


router.route('/:postId')
    .get(commentController.getCommentsByPost);

router.route('/delete/:id')
        .delete(commentController.deleteComment);
module.exports = router;