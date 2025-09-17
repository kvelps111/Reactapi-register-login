import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import axios from 'axios';

export default function Dashboard() {
  const { user, token, logout } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: '', body: '' });
  const [editingPostId, setEditingPostId] = useState(null);

  const userPosts = posts.filter(post => post.user_id === user.id);
const otherPosts = posts.filter(post => post.user_id !== user.id);


  const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

 
  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const response = await api.get('/posts');
      setPosts(response.data);
    } catch (error) {
      console.error('Failed to fetch posts', error);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (err) {
      console.error('Logout failed', err);
    }
    logout();
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingPostId) {
        await api.put(`/posts/${editingPostId}`, form);
        setEditingPostId(null);
      } else {
        await api.post('/posts', form);
      }
      setForm({ title: '', body: '' });
      loadPosts();
    } catch (error) {
      console.error('Error submitting post:', error);
    }
  };

  const handleEdit = (post) => {
    setForm({ title: post.title, body: post.body });
    setEditingPostId(post.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.delete(`/posts/${id}`);
      loadPosts();
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  return (
    <div>
      <h2>Welcome, {user?.name}</h2>
      <button onClick={handleLogout}>Logout</button>

      <h3>{editingPostId ? 'Edit Post' : 'Create Post'}</h3>
      <form onSubmit={handleSubmit}>
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Title"
          required
        />
        <textarea
          name="body"
          value={form.body}
          onChange={handleChange}
          placeholder="Body"
          required
        />
        <button type="submit">{editingPostId ? 'Update' : 'Create'}</button>
      </form>

      <h3>Your Posts</h3>
      <ul>
        {posts.filter(post => post.user_id === user.id) // ✅ Only your posts
    .map(post =>(
          <li key={post.id} style={{ marginBottom: '1em' }}>
            
            {post.user_id === user.id && (
      <>
      <h4>{post.title}</h4>
          <p>{post.body}</p>
      
        <button onClick={() => handleEdit(post)}>Edit</button>
        <button
          onClick={() => handleDelete(post.id)}
          style={{ marginLeft: '0.5em', color: 'red' }}
        >
          Delete
        </button>
      </>
    )}
          </li>
        ))}
      </ul>

         <h3>All Posts</h3>
    <ul>
      {otherPosts.map(post => (
        <li key={post.id}>
          <h4>{post.title}</h4>
          <p>{post.body}</p>
          <small>By User ID: {post.user_id}</small>
        </li>
      ))}
    </ul>



    </div>
  );
}
