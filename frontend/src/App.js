// frontend/src/App.js
import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import axios from 'axios';
import MemoryRow from './components/MemoryRow';
import UploadForm from './components/UploadForm';

// Lazy-load the modal so its code isn't part of the initial bundle.
const MemoryModal = lazy(() => import('./components/MemoryModal'));

// Base URL for the API; override with REACT_APP_API_URL in .env for production.
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [seasons, setSeasons] = useState([]);     // grouped data (Seasons -> Series -> Episodes)
  const [recent, setRecent] = useState([]);       // flat "Recent Uploads" list
  const [activeYear, setActiveYear] = useState(1); // selected Season tab
  const [loading, setLoading] = useState(true);

  // Slideshow state: which series is open and at what episode index
  const [slideshow, setSlideshow] = useState(null); // { memories, index, season }

  const fetchGrouped = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/memories/grouped`);
      setSeasons(res.data.seasons || []);
    } catch (err) {
      console.error('Error fetching grouped memories:', err);
    }
  }, []);

  const fetchRecent = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/memories?page=1&limit=24`);
      setRecent(res.data.data || []);
    } catch (err) {
      console.error('Error fetching recent memories:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchGrouped(), fetchRecent()]);
  }, [fetchGrouped, fetchRecent]);

  const handleUploadSuccess = () => {
    // Refresh both grouped and recent so the new memory appears immediately.
    fetchGrouped();
    fetchRecent();
  };

  const openSlideshow = (memories, index, season) => {
    setSlideshow({ memories, index, season });
  };
  const closeSlideshow = () => setSlideshow(null);

  const activeSeason = seasons.find((s) => s.academicYear === activeYear);

  return (
    <div className="min-h-screen text-[#f5f5f7] pb-16 overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b border-[#26262e] bg-[#0b0b0f]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center px-4 md:px-8 h-16">
          <h1 className="text-2xl font-bold text-[#e50914] tracking-tight">COLLEGEFLIX</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto pt-10 pb-6 px-4">
        <UploadForm onUploadSuccess={handleUploadSuccess} />
      </div>

      {/* Season (Year) selector — Netflix-style tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-sm text-[#9a9aa5] mr-1 hidden sm:block">Seasons:</span>
          {[1, 2, 3, 4].map((y) => (
            <button
              key={y}
              onClick={() => setActiveYear(y)}
              className={`season-tab px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeYear === y
                  ? 'bg-[#e50914] text-white'
                  : 'bg-[#16161c] text-[#9a9aa5] hover:text-white border border-[#26262e]'
              }`}
            >
              Year {y}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-1 md:px-4 mt-4">
        {/* Series rows for the active season */}
        {activeSeason && activeSeason.series.length > 0 ? (
          activeSeason.series.map((series) => (
            <MemoryRow
              key={series.category}
              title={series.category}
              season={activeYear}
              memories={series.memories}
              onCardClick={(memory, index) => openSlideshow(series.memories, index, activeYear)}
            />
          ))
        ) : (
          !loading && (
            <div className="text-center mt-24 animate-fade-in-up">
              <p className="text-[#9a9aa5] text-lg font-light">
                No memories for Year {activeYear} yet — upload one above. 🎬
              </p>
            </div>
          )
        )}

        {/* Recent Uploads master row (flat, newest first) */}
        {recent.length > 0 && (
          <MemoryRow
            title="Recent Uploads"
            season={null}
            memories={recent}
            onCardClick={(memory, index) => openSlideshow(recent, index, null)}
          />
        )}

        {loading && (
          <div className="flex items-center justify-center space-x-1.5 mt-10">
            <span className="w-2.5 h-2.5 bg-[#e50914] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2.5 h-2.5 bg-[#e50914] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2.5 h-2.5 bg-[#e50914] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
          </div>
        )}
      </main>

      {slideshow && (
        <Suspense fallback={null}>
          <MemoryModal
            memories={slideshow.memories}
            startIndex={slideshow.index}
            season={slideshow.season}
            onClose={closeSlideshow}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
