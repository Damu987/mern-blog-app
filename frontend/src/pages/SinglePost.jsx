import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Link } from 'react-router-dom';
import { BiArrowBack, BiEdit, BiTrash, BiUser, BiEnvelope, BiCalendar, BiTime } from "react-icons/bi";

export default function SinglePost() {

    const { id } = useParams();
    const { token } = useAuth();
    const navigate = useNavigate();

    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    const [likesCount, setLikesCount] = useState(0);

const [liked, setLiked] = useState(false);
    
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState("");
    const [commentErr, setCommentErr] = useState("");

    const [errMsg, setErrMsg] = useState("");

    useEffect(() => {

        const fetchPost = async () => {
            try {
                const response = await fetch(
                    `http://localhost:3500/posts/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    return setErrMsg(data.message);
                }

                setPost(data);
                setLikesCount(data.likes.length);

                 setLiked(
                    data.likes.includes(userId)
                 );
                const commentResponse = await fetch(
                      `http://localhost:3500/comments/${id}`,
                      {
                         headers: {
                            Authorization: `Bearer ${token}`
                         }
                      }
                   );
                   
                   const commentData = await commentResponse.json();
                   
                   if (commentResponse.ok) {
                      setComments(commentData);
                   }
            } catch (error) {

                setErrMsg("Failed to load post");

            } finally {

                setLoading(false);
            }
        };

        if (token) {
            fetchPost();
        }

    }, [id, token]);


    const handleDelete = async () => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this post?"
        );
        if(!confirmDelete) return;
        try{
            const response = await fetch(
                "http://localhost:3500/posts",
                {
                    method:'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        id: post._id
                    })
                }
            );

            const data = await response.json();

            if(!response.ok){
                return setErrMsg(data.message);
            }
            navigate('/posts')
        }catch(error){
            setErrMsg("failed to delete post")
        }
    };

    const handleCommentSubmit = async (e) => {

   e.preventDefault();
   setCommentErr('');

   if (!commentText.trim()) {
   return setCommentErr("Comment cannot be empty");
}
   try {

      const response = await fetch(
         "http://localhost:3500/comments",
         {
            method: "POST",

            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`
            },

            body: JSON.stringify({
               content: commentText,
               postId: post._id
            })
         }
      );

      const data = await response.json();

      if (!response.ok) {
         return setCommentErr(data.message);
      }

      // clear textarea
      setCommentText("");

      // refetch comments
      const commentResponse = await fetch(
         `http://localhost:3500/comments/${id}`,
         {
            headers: {
               Authorization: `Bearer ${token}`
            }
         }
      );

      const commentData = await commentResponse.json();

      setComments(commentData);

   } catch (error) {

      setCommentErr("Failed to add comment");
   }
};

const handleDeleteComment = async (commentId) => {

   const confirmDelete = window.confirm(
      "Delete this comment?"
   );

   if (!confirmDelete) return;

   try {

      const response = await fetch(
         `http://localhost:3500/comments/delete/${commentId}`,
         {
            method: "DELETE",

            headers: {
               Authorization: `Bearer ${token}`
            }
         }
      );

      const data = await response.json();

      if (!response.ok) {
         return setCommentErr(data.message);
      }

      // remove deleted comment instantly
     setComments((prev) =>
   prev.filter(
      (comment) => comment._id !== commentId
   )
);

   } catch (error) {

      setCommentErr("Failed to delete comment");
   }
};

const handleLike = async () => {

   try {

      const response = await fetch(
         `http://localhost:3500/posts/like/${post._id}`,
         {
            method: 'PATCH',

            headers: {
               Authorization: `Bearer ${token}`
            }
         }
      );

      const data = await response.json();

      if (!response.ok) return;

      setLikesCount(data.likesCount);

      setLiked(data.liked);

   } catch (error) {

      console.log(error);
   }
};
      // LOADING STATE
    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-neutral-800 border-r-transparent"></div>
                    <p className="mt-4 text-neutral-600 font-medium">Loading post...</p>
                </div>
            </div>
        );
    }

    // ERROR STATE
    if (errMsg && !post) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                        <span className="text-4xl">⚠️</span>
                    </div>
                    <h2 className="text-2xl font-bold text-neutral-900 mb-2">Error Loading Post</h2>
                    <p className="text-neutral-600 mb-6">{errMsg}</p>
                    <Link
                        to="/posts"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors duration-200 font-medium"
                    >
                        <BiArrowBack />
                        Back to Posts
                    </Link>
                </div>
            </div>
        );
    }
    
    return (
        <section className="single-post-container">

            <h1>{post.title}</h1>

            <p>{post.content}</p>

            <hr />
            <button onClick={handleLike}>
                {liked ? 'Unlike' : 'Like'}
             </button>
             
             <p>{likesCount} likes</p>

                <h2>Comments ({comments.length})</h2>
                
                <form onSubmit={handleCommentSubmit}>
                
                   <textarea
                      rows="4"
                      placeholder="Write a comment..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                   />
                
                   <button type="submit">
                      Add Comment
                   </button>
                
                </form>
                
                {commentErr && (
                   <p>{commentErr}</p>
                )}

              <div className="comments-list">

  {!comments.length ? (

    <p>No comments yet</p>

  ) : (

    comments.map((comment) => (

      <div
        key={comment._id}
        className="comment-card"
      >

        <h4>
          {comment.author?.username}
        </h4>

        <p>
          {comment.content}
        </p>

        <small>
          {new Date(comment.createdAt).toLocaleString()}
        </small>

        <br />

        <button
          onClick={() => handleDeleteComment(comment._id)}
        >
          Delete
        </button>

      </div>
    ))
  )}
</div>

            <div className="post-meta">

                <small>
                    Author: {post.author?.username}
                </small>

                <br />

                <small>
                    Email: {post.author?.email}
                </small>
                 <Link to={`/posts/edit/${post._id}`}>
                    Edit Post
                </Link>
                <button onClick={handleDelete}>Delete Post</button>
            </div>

        </section>
    );
}