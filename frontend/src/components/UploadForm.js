// frontend/src/components/UploadForm.js
import { useState } from 'react';
import axios from 'axios';

// Base URL for the API; override with REACT_APP_API_URL in .env for production.
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const CATEGORIES = ['College', 'Friends', 'Trips', 'Hostel', 'Events', 'Other'];

const fieldClass =
  'w-full px-3.5 py-2.5 rounded-lg bg-[#0b0b0f] text-[#f5f5f7] placeholder-[#6b6b74] border border-[#26262e] focus:outline-none focus:border-[#e50914] focus:ring-1 focus:ring-[#e50914] transition-colors';
const labelClass = 'block text-sm font-medium text-[#9a9aa5] mb-2';

const UploadForm = ({ onUploadSuccess }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('College');
  const [people, setPeople] = useState('');
  const [academicYear, setAcademicYear] = useState('1');
  const [episode, setEpisode] = useState('');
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
      formData.append('category', category);
      formData.append('people', people); // comma-separated; backend splits into array
      formData.append('academicYear', academicYear);
      if (episode) formData.append('episode', episode);
      if (file) {
        formData.append('media', file);
      }

      // Send Request
      await axios.post(`${API_URL}/api/memories`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Memory uploaded successfully!');

      // Clear the form fields
      setTitle('');
      setDescription('');
      setCategory('College');
      setPeople('');
      setAcademicYear('1');
      setEpisode('');
      setFile(null);

      // Notify the parent component
      onUploadSuccess();

    } catch (error) {
      console.error('Error uploading memory:', error);
      alert('Failed to upload memory.');
    }
  };

  return (
    <div className="p-6 md:p-8 bg-[#16161c] border border-[#26262e] rounded-2xl shadow-xl">
      <h2 className="text-[#f5f5f7] text-xl font-semibold mb-6">Upload a New Memory</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="title" className={labelClass}>Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your memory a title"
            className={fieldClass}
            required
          />
        </div>
        <div>
          <label htmlFor="description" className={labelClass}>Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="3"
            placeholder="Add a short description (optional)"
            className={`${fieldClass} resize-none`}
          ></textarea>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="category" className={labelClass}>Series (Theme)</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={fieldClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="academicYear" className={labelClass}>Season (Year)</label>
            <select
              id="academicYear"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className={fieldClass}
            >
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="people" className={labelClass}>With (friends)</label>
            <input
              type="text"
              id="people"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              placeholder="Alex, Sam, Jordan"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="episode" className={labelClass}>Episode # (optional)</label>
            <input
              type="number"
              id="episode"
              min="1"
              value={episode}
              onChange={(e) => setEpisode(e.target.value)}
              placeholder="Auto"
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="media" className={labelClass}>Image or Video</label>
          <input
            type="file"
            id="media"
            accept="image/*,video/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full text-sm text-[#9a9aa5] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#26262e] file:text-[#f5f5f7] file:cursor-pointer hover:file:bg-[#33333d] transition-colors cursor-pointer"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-[#e50914] hover:bg-[#f6121d] text-white font-semibold py-2.5 px-4 rounded-lg transition-colors active:scale-[0.99]"
        >
          Upload
        </button>
      </form>
    </div>
  );
};

export default UploadForm;
