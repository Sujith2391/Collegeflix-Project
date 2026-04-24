// frontend/src/App.js
import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import MemoryRow from './components/MemoryRow';
import UploadForm from './components/UploadForm';
import MemoryModal from './components/MemoryModal';

function App() {
  const [memories, setMemories] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  
  // Ref for intersection observer to trigger infinite scroll
  const observer = useRef();
  const lastMemoryElementRef = useCallback(node => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(entries => {
          if (entries[0].isIntersecting && hasMore) {
              setPage(prevPage => prevPage + 1);
          }
      });
      if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  const fetchMemories = async (pageNum, isInitial = false) => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/memories?page=${pageNum}&limit=20`);
      
      const newMemories = response.data.data;
      
      setMemories(prev => {
          // Prevent duplicates if re-fetching the initial page
          if (isInitial) return newMemories;
          
          const existingIds = new Set(prev.map(m => m._id));
          const filteredNew = newMemories.filter(m => !existingIds.has(m._id));
          return [...prev, ...filteredNew];
      });
      
      setHasMore(pageNum < response.data.totalPages);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching memories:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories(page);
    // eslint-disable-next-line
  }, [page]);

  const handleUploadSuccess = () => {
    // Reset to page 1 and fetch aggressively so the new memory appears
    setPage(1);
    fetchMemories(1, true);
  };

  // Group memories by Tag dynamically for Netflix-style rows
  const groupedMemories = () => {
      const groups = {
          "Recent Uploads": memories // Always have the master row
      };
      
      memories.forEach(memory => {
          // Ensure tags is parsed if it came as a single string occasionally, 
          // but mongoose schema expects an array of strings.
          let tagsArray = Array.isArray(memory.tags) ? memory.tags : 
                          (typeof memory.tags === 'string' ? memory.tags.split(',') : []);

          tagsArray.forEach(tag => {
              const cleanedTag = tag.trim().replace(/^#/, ''); // Remove hashtag if user added it
              // Ignore empty tags
              if (cleanedTag.length > 0) {
                  const capitalized = cleanedTag.charAt(0).toUpperCase() + cleanedTag.slice(1);
                  if (!groups[capitalized]) groups[capitalized] = [];
                  
                  // Avoid duplicates in the same row
                  if (!groups[capitalized].find(m => m._id === memory._id)) {
                      groups[capitalized].push(memory);
                  }
              }
          });
      });
      
      return groups;
  };

  const groups = groupedMemories();

  return (
    <div className="bg-[#141414] min-h-screen text-gray-100 font-sans pb-10 overflow-x-hidden">
      <header className="p-4 bg-gradient-to-b from-black/90 to-transparent fixed top-0 w-full z-40 transition-all">
        <h1 className="text-4xl font-extrabold text-red-600 tracking-widest drop-shadow-md">COLLEGEFLIX</h1>
      </header>
      
      <div className="pt-28 pb-8 px-4 md:px-12 relative z-20">
         <UploadForm onUploadSuccess={handleUploadSuccess} />
      </div>

      <main className="relative z-10 -mt-4">
        {Object.keys(groups).length > 0 ? (
            Object.entries(groups).map(([groupTitle, groupMemories]) => {
                // Ignore groups with only 1 item to avoid sparse rows, unless it's the "Recent Uploads" master row
                if (groupTitle !== "Recent Uploads" && groupMemories.length < 2) return null;
                
                return (
                    <MemoryRow 
                        key={groupTitle} 
                        title={groupTitle} 
                        memories={groupMemories} 
                        onCardClick={setSelectedMemory}
                    />
                );
            })
        ) : !loading && (
          <p className="text-center text-gray-400 mt-20 text-xl font-light">No memories yet. Time to upload some! 🎬</p>
        )}
        
        {/* Intersection Observer Target */}
        <div ref={lastMemoryElementRef} className="h-20 w-full flex justify-center items-center mt-8">
            {loading && (
                 <div className="flex items-center space-x-2 animate-pulse">
                     <div className="w-4 h-4 bg-red-600 rounded-full"></div>
                     <div className="w-4 h-4 bg-red-600 rounded-full animation-delay-200"></div>
                     <div className="w-4 h-4 bg-red-600 rounded-full animation-delay-400"></div>
                 </div>
            )}
        </div>
      </main>

      {selectedMemory && (
          <MemoryModal 
              memory={selectedMemory} 
              onClose={() => setSelectedMemory(null)} 
          />
      )}
    </div>
  );
}

export default App;