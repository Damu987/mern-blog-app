import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BiPlus, BiUser, BiCalendar, BiTime } from 'react-icons/bi';
import { useAuth } from "../context/AuthContext";

export default function Posts() {

    const { token } = useAuth();

    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errMsg, setErrMsg] = useState("");

    useEffect(() => {

        const fetchPosts = async () => {

            try {
                const response = await fetch(
                    "http://localhost:3500/posts",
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

                setPosts(data);

            } catch (error) {
                setErrMsg("Failed to fetch posts");

            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchPosts();
        }

    }, [token]);

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-neutral-800 border-r-transparent">
                        <p className="mt-4 text-neutral-600 font-medium">Loading Posts...</p>

                    </div>
                </div>
            </div>
        );
    }

    return (
        <section className="min-h-screen bg-neutral-50">

            <header className="bg-white border-b border-neutral-200 sticky top-0 z-10 shadow-sm">
               <div className="max-w-5x1 mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div>
                    <h1 className="text-3x1 font-bold text-neutral-900">All Posts</h1>
                    <p className="mt-1 text-sm text-neutral-500">Explore articles from our community</p>
                </div>
               </div>

                <Link to="/create-post"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors duration-200 font-medium shadow-sm">
                    <BiPlus className='text-xl' />
                    Create Post
                </Link>

            </header>
            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {errMsg && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg">
                   <p className="text-red-800 text-sm font-medium">{errMsg}</p>
                </div>
            )}

            {!posts.length ? (
                <div className='bg-white rounded-lg border border-neutral-200 p-12 text-center'>
                    <div className="w-16 h-16 mx-auto mb-4 bg-neutral-100 rounded-full flex items-center justify-center">
                        <BiPlus className="text-3xl text-neutral-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">No posts yet</h3>
                    <p className="text-neutral-500 mb-6">Be the first to share your thoughts with the community.</p>
                     <Link
                            to="/create-post"
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors duration-200 font-medium"
                        >
                            <BiPlus className="text-xl" />
                            Create Your First Post
                        </Link>
                </div>
            ) : (
           <div className="grid gap-6">
              { posts.map((post) => (
          
            <article
              key={post._id}
              className="bg-white rounded-lg border border-neutral-200 hover:border-neutral-300 hover:shadow-md transition-all duration-200 overflow-hidden">
               <div className="p-6">
              <Link to={`/posts/${post._id}`}>
                  <h2 className="text-2xl font-bold text-neutral-900 hover:text-neutral-700 transition-colors mb-3 line-clamp-2">
                    {post.title}
                  </h2>
              </Link>
          
              <p className="text-neutral-600 leading-relaxed mb-4 line-clamp-3">
                  {post.content.substring(0, 120)}...
              </p>
          
              <div className="flex-items-center gap-4 text-sm text-neutral-500 pt-4 border-t border-neutral-100">
                <div className="flex items-center gap-1.5">
                    <BiUser className='text-base' />
                    <span className="font-medium text-neutral-700">
                        {post.author?.username}
                    </span>
                </div>
              </div>
          
              <span className="text-neutral-300">•</span>
          
              <div className="flex items-center gap-1.5">
                <BiCalendar className='text-base' />
                <time>
                    {new Date(post.createdAt).toLocaleDateString('en-us', {
                        month:'short',
                        day:'numeric',
                        year: 'numeric'
                    })}
                </time>
              </div>

              <span className="text-neutral-300">•</span>
              {/*Read estimate time*/}
              <div className="flex items-center gap-1.5">
                <BiTime className="text-base" />
                <span>{Math.ceil(post.content.length / 1000)}min read</span>
              </div>
             </div>
          </article>
                   ))}
     </div>
             )}

   </main>
 </section>
 );
}