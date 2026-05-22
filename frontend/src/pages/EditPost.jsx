import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EditPost = () => {

    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [errMsg, setErrMsg] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPost = async() => {
            try{
                const response = await fetch(
                    `http://localhost:3500/posts/${id}`,
                    {
                        headers:{
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                const data = await response.json();
                if(!response.ok){
                    return setErrMsg(data.message);
                }
                setTitle(data.title);
                setContent(data.content);
            }catch(error){
                setErrMsg("Failed to load post");
            }finally{
                setLoading(false);
            }
        };
        if(token){
            fetchPost();
        }
    }, [id, token]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try{
            const response = await fetch(
                'http://localhost:3500/posts',
                {
                    method: "PATCH",
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        id, 
                        title,
                        content
                    })
                }
            );

            const data = await response.json();
            if(!response.ok){
                return setErrMsg(data.message);
            }
            navigate(`/posts/${id}`);
        }catch(error){
            setErrMsg("Failed to update post");
        }
    }

    if(loading){
        return <h2>Loading...</h2>
    }
  return (
    <section className="edit-post-container">
      <h1>Edit Post</h1>

      {errMsg && (
        <p>{errMsg}</p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
               type="text"
               value={title}
               onChange={(e) => setTitle(e.target.value)}
               required />
        </div>
        <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea rows="6"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      required />
        </div>
        <button type="submit">Update post</button>
      </form>
    </section>
  )
}

export default EditPost