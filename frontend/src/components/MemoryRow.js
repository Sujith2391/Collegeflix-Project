// frontend/src/components/MemoryRow.js
import React, { useRef } from 'react';
import MemoryCard from './MemoryCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const MemoryRow = ({ title, memories, onCardClick }) => {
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
        <div className="py-6 px-4 md:px-12 relative group">
            <h2 className="text-gray-100 text-xl font-bold mb-4 ml-2 transition duration-300 hover:text-white">
                {title}
            </h2>

            {/* Left Button */}
            <button 
                onClick={() => handleScroll('left')}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 text-white w-12 h-44 hidden md:flex opacity-0 group-hover:opacity-100 items-center justify-center hover:bg-black hover:scale-110 transition-all duration-300 rounded-r-md"
            >
                <ChevronLeft size={40} />
            </button>

            {/* Scroll Container */}
            <div 
                ref={rowRef} 
                className="flex overflow-x-scroll scroll-smooth space-x-2 py-4 -my-4"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {/* CSS hack for hide-scrollbar if the custom css class is missing */}
                <style>{`
                    .flex::-webkit-scrollbar { display: none; }
                `}</style>
                
                {memories.map((memory) => (
                    <MemoryCard key={memory._id} memory={memory} onClick={onCardClick} />
                ))}
            </div>

            {/* Right Button */}
            <button 
                onClick={() => handleScroll('right')}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 text-white w-12 h-44 hidden md:flex opacity-0 group-hover:opacity-100 items-center justify-center hover:bg-black hover:scale-110 transition-all duration-300 rounded-l-md"
            >
                <ChevronRight size={40} />
            </button>
        </div>
    );
};

export default MemoryRow;
