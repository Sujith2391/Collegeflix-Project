// frontend/src/components/MemoryCard.js
import React from 'react';

const MemoryCard = ({ memory, onClick }) => {
    const { title, mediaUrl } = memory;
    const isVideo = mediaUrl.match(/\.(mp4|webm|mov|mkv)$/i);

    // Apply Cloudinary transformations for images only
    let displayUrl = mediaUrl;
    if (!isVideo && displayUrl.includes('/upload/')) {
        // Serve a smaller, optimized webp image for the thumbnail card
        displayUrl = displayUrl.replace('/upload/', '/upload/w_400,c_fill,q_auto,f_auto/');
    }

    return (
        <div 
            onClick={() => onClick(memory)}
            className="flex-none p-2 w-[280px] transform transition-all duration-300 hover:scale-[1.08] hover:z-20 cursor-pointer group"
        >
            <div className="bg-gray-900 rounded-md overflow-hidden shadow-2xl h-44 relative border border-transparent group-hover:border-red-600 transition-colors">
                {isVideo ? (
                    <video
                        src={mediaUrl}
                        className="w-full h-full object-cover opacity-75 group-hover:opacity-100 transition-opacity duration-300"
                        preload="metadata"
                    />
                ) : (
                    <img
                        src={displayUrl}
                        alt={title}
                        loading="lazy"
                        className="w-full h-full object-cover opacity-75 group-hover:opacity-100 transition-opacity duration-300"
                    />
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/80 to-transparent p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <h3 className="text-white font-bold text-lg truncate drop-shadow-md">{title}</h3>
                </div>
                
                {isVideo && (
                    <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                        Video
                    </div>
                )}
            </div>
        </div>
    );
};

export default MemoryCard;
