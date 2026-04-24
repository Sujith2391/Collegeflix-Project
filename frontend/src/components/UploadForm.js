// frontend/src/components/UploadForm.js
import React, { useState } from 'react';
import axios from 'axios';

const UploadForm = ({ onUploadSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent default form submission

    if (!title) {
      alert('Title is required!');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      // formData.append('tags', 'New'); // Optional type of tags
      if (file) {
        formData.append('media', file);
      }

      // Send Request
      await axios.post('http://localhost:5000/api/memories', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Memory uploaded successfully!');

      // Clear the form fields
      setTitle('');
      setDescription('');
      setFile(null);
      // Reset file input manually if needed, or by key

      // Notify the parent component
      onUploadSuccess();

    } catch (error) {
      console.error('Error uploading memory:', error);
      alert('Failed to upload memory.');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-lg mx-auto bg-gray-800 rounded-lg shadow-lg mb-8">
      <h2 className="text-white text-2xl font-bold mb-4">Upload a New Memory</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="title" className="block text-gray-300 mb-2">Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-red-500"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="description" className="block text-gray-300 mb-2">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-red-500"
          ></textarea>
        </div>
        <div className="mb-4">
          <label htmlFor="media" className="block text-gray-300 mb-2">Image or Video</label>
          <input
            type="file"
            id="media"
            accept="image/*,video/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full p-2 rounded bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-red-500"
          />
        </div>
        <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
          Upload
        </button>
      </form>
    </div>
  );
};

export default UploadForm;