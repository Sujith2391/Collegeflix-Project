// frontend/src/components/MemoryRow.js
import { useRef } from 'react';
import MemoryCard from './MemoryCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MemoryRow = ({ title, memories, season, onCardClick }) => {
    const rowRef = useRef(null);

    const handleScroll = (direction) => {
        if (rowRef.current) {
            const { scrollLeft, clientWidth } = rowRef.current;
            const scrollTo = direction === 'left' ? scrollLeft - clientWidth + 200 : scrollLeft + clientWidth - 200;
            rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    if (!memories || memories.length === 0) return null;

    return (
        <div className="py-5 px-2 md:px-4 relative group">
            <h2 className="text-[#f5f5f7] text-lg font-semibold mb-3 ml-2">
                {title}
            </h2>

            {/* Left Button */}
            <button
                onClick={() => handleScroll('left')}
                aria-label="Scroll left"
                className="absolute left-0 top-[calc(50%+0.75rem)] -translate-y-1/2 z-10 bg-[#0b0b0f]/80 backdrop-blur-sm text-white w-10 h-40 hidden md:flex opacity-0 group-hover:opacity-100 items-center justify-center hover:bg-[#0b0b0f] transition-all duration-300 rounded-r-xl"
            >
                <ChevronLeft size={28} />
            </button>

            {/* Scroll Container */}
            <div
                ref={rowRef}
                className="flex overflow-x-auto no-scrollbar scroll-smooth py-2"
            >
                {memories.map((memory, index) => (
                    <MemoryCard
                        key={memory._id}
                        memory={memory}
                        index={index}
                        season={season}
                        onClick={onCardClick}
                    />
                ))}
            </div>

            {/* Right Button */}
            <button
                onClick={() => handleScroll('right')}
                aria-label="Scroll right"
                className="absolute right-0 top-[calc(50%+0.75rem)] -translate-y-1/2 z-10 bg-[#0b0b0f]/80 backdrop-blur-sm text-white w-10 h-40 hidden md:flex opacity-0 group-hover:opacity-100 items-center justify-center hover:bg-[#0b0b0f] transition-all duration-300 rounded-l-xl"
            >
                <ChevronRight size={28} />
            </button>
        </div>
    );
};

export default MemoryRow;
