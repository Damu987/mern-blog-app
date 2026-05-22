import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function CreatePost(){
    const navigate = useNavigate();
    const { token } = useAuth();

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [errMsg, setErrMsg] = useState('');


    const handleImageChange = (e) => {

      const file = e.target.files[0];

      if (!file) return;

      setImage(file);

      setPreview(URL.createObjectURL(file));
   };

    const handleSubmit = async(e) => {
        e.preventDefault();

        try{

            const formData = new FormData();
            formData.append("title", title);
            formData.append("content", content);
            formData.append("image", image);

            const response = await fetch(
                'http://localhost:3500/posts',
                {
                    method: 'POST',
                    headers:{
                        'Content-Type': 'application/json',
                         Authorization: `Bearer ${token}`
                    },

                    body: formData
                }
            );
            const data = await response.json();

            if(!response.ok){
                return setErrMsg(data.message);
            }
            console.log(data);

            //redirect after success
            navigate('/posts');
        }catch(error){
            setErrMsg("Failed to create post");
        }
    }

    return(
        <section className="create-post-container">
            <h1>Create Post</h1>
            {
                errMsg && (
                    <p className="error-message">
                        {errMsg}
                    </p>
                )
            }
            <form onSubmit={handleSubmit}>
                {/*Title*/}
                <div className="form-group">
                    <label>Title</label>
                    <input 
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter title"
                        required
                    />
                </div>
               {/*Content*/}
               <div className="form-group">
                  <label>Content</label>

                  <textarea 
                      rows="6"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder='Write your post...'
                      required
                  />
               </div>

                {/* IMAGE */}

            <div>

               <label>Upload Image</label>

               <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
               />

            </div>

            {/* PREVIEW */}

            {preview && (

               <div>

                  <img
                     src={preview}
                     alt="Preview"
                     width="300"
                  />

               </div>
            )}

               <button type="submit">
                  Create Post
               </button>

            </form>
        </section>
    )
}