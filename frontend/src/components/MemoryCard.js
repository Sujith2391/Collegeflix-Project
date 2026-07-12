// frontend/src/components/MemoryCard.js
import { useRef, useState } from 'react';

const isVideoUrl = (url) => /\.(mp4|webm|mov|mkv)$/i.test(url);

const MemoryCard = ({ memory, index, season, onClick }) => {
    const { title, mediaUrl, episode, people } = memory;
    const isVideo = isVideoUrl(mediaUrl);
    const videoRef = useRef(null);
    const [hovered, setHovered] = useState(false);

    // Apply Cloudinary transformations for images only
    let displayUrl = mediaUrl;
    if (!isVideo && displayUrl.includes('/upload/')) {
        displayUrl = displayUrl.replace('/upload/', '/upload/w_400,c_fill,q_auto,f_auto/');
    }

    const handleEnter = () => {
        setHovered(true);
        // Netflix-style: start muted autoplay preview on hover
        if (isVideo && videoRef.current) {
            videoRef.current.currentTime = 0;
            videoRef.current.play().catch(() => {});
        }
    };

    const handleLeave = () => {
        setHovered(false);
        if (isVideo && videoRef.current) {
            videoRef.current.pause();
        }
    };

    return (
        <div
            onClick={() => onClick(memory, index)}
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            className="flex-none p-2 w-[240px] transform transition-all duration-300 hover:scale-[1.05] hover:z-20 cursor-pointer group"
        >
            <div className="bg-[#16161c] rounded-xl overflow-hidden shadow-lg h-40 relative border border-[#26262e] group-hover:border-[#e50914] transition-colors duration-300">
                {isVideo ? (
                    <video
                        ref={videoRef}
                        src={mediaUrl}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                        muted
                        loop
                        playsInline
                        preload="metadata"
                    />
                ) : (
                    <img
                        src={displayUrl}
                        alt={title}
                        loading="lazy"
                        className={`w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300 ${
                            hovered ? 'ken-burns' : ''
                        }`}
                    />
                )}

                {/* Episode badge */}
                {episode && (
                    <div className="episode-badge absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                        {season ? `S${season} ` : ''}E{episode}
                    </div>
                )}

                {isVideo && !hovered && (
                    <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm text-white text-[10px] font-medium uppercase tracking-wide px-2 py-0.5 rounded-full">
                        Video
                    </div>
                )}

                {/* Hover overlay: title + people */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <h3 className="text-white font-semibold text-base truncate">{title}</h3>
                    {people && people.length > 0 && (
                        <p className="text-[#9a9aa5] text-xs mt-0.5 truncate">
                            with {people.join(', ')}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MemoryCard;
