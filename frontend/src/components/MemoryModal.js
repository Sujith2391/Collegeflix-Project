// frontend/src/components/MemoryModal.js
import { useState, useEffect, useRef, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';

const isVideoUrl = (url) => /\.(mp4|webm|mov|mkv)$/i.test(url);

const IMAGE_DURATION = 5000; // ms per image in slideshow mode

const MemoryModal = ({ memories, startIndex = 0, season, onClose }) => {
    const [index, setIndex] = useState(startIndex);
    const [playing, setPlaying] = useState(true); // auto-advance slideshow
    const [progress, setProgress] = useState(0); // 0..1 for current slide
    const timerRef = useRef(null);
    const progressRef = useRef(null);

    const total = memories.length;
    const memory = memories[index];
    const isVideo = isVideoUrl(memory.mediaUrl);

    const goNext = useCallback(() => {
        setIndex((i) => (i + 1) % total);
        setProgress(0);
    }, [total]);

    const goPrev = useCallback(() => {
        setIndex((i) => (i - 1 + total) % total);
        setProgress(0);
    }, [total]);

    // Reset progress when the slide changes
    useEffect(() => {
        setProgress(0);
    }, [index]);

    // Slideshow auto-advance (images only; videos play to completion)
    useEffect(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (progressRef.current) clearInterval(progressRef.current);

        if (!playing) return;
        if (isVideo) return; // let the video play; no auto-advance for video

        const start = Date.now();
        progressRef.current = setInterval(() => {
            const p = Math.min(1, (Date.now() - start) / IMAGE_DURATION);
            setProgress(p);
            if (p >= 1) goNext();
        }, 50);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (progressRef.current) clearInterval(progressRef.current);
        };
    }, [playing, isVideo, index, goNext]);

    // Keyboard navigation
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
            else if (e.key === 'ArrowRight') goNext();
            else if (e.key === 'ArrowLeft') goPrev();
            else if (e.key === ' ') {
                e.preventDefault();
                setPlaying((p) => !p);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [goNext, goPrev, onClose]);

    const episodeLabel = memory.episode
        ? `S${season || '?'}E${memory.episode}`
        : `Episode ${index + 1}`;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fade-in-up"
        >
            {/* Top bar: episode label + close */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4 bg-gradient-to-b from-black/80 to-transparent"
            >
                <div className="text-white">
                    <span className="text-[#e50914] font-semibold text-sm mr-2">{episodeLabel}</span>
                    <span className="text-[#9a9aa5] text-sm">{memory.title}</span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setPlaying((p) => !p)}
                        aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
                        className="text-[#9a9aa5] hover:text-white transition-colors"
                    >
                        {playing ? <Pause size={22} /> : <Play size={22} />}
                    </button>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="text-[#9a9aa5] hover:text-white transition-colors"
                    >
                        <X size={28} />
                    </button>
                </div>
            </div>

            {/* Prev / Next */}
            <button
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                aria-label="Previous"
                className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 z-50 text-white/80 hover:text-white bg-black/50 hover:bg-black/70 rounded-full p-2 transition-colors"
            >
                <ChevronLeft size={32} />
            </button>
            <button
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                aria-label="Next"
                className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 z-50 text-white/80 hover:text-white bg-black/50 hover:bg-black/70 rounded-full p-2 transition-colors"
            >
                <ChevronRight size={32} />
            </button>

            {/* Media */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-5xl max-h-[92vh] flex flex-col items-center"
            >
                {isVideo ? (
                    <video
                        key={memory._id}
                        src={memory.mediaUrl}
                        className="max-h-[72vh] w-auto mx-auto shadow-2xl bg-black rounded-xl"
                        controls
                        autoPlay
                    />
                ) : (
                    <img
                        key={memory._id}
                        src={memory.mediaUrl}
                        alt={memory.title}
                        className="ken-burns max-h-[72vh] w-auto mx-auto shadow-2xl rounded-xl bg-black"
                    />
                )}

                <div className="mt-4 text-center w-full max-w-2xl px-4">
                    <h2 className="text-2xl font-semibold text-white mb-1">{memory.title}</h2>
                    {memory.people && memory.people.length > 0 && (
                        <p className="text-[#e50914] text-sm mb-2">with {memory.people.join(', ')}</p>
                    )}
                    {memory.description && (
                        <p className="text-[#9a9aa5] text-base leading-relaxed">{memory.description}</p>
                    )}
                </div>
            </div>

            {/* Slideshow progress bar */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-0 left-0 right-0 h-1 bg-white/10"
            >
                <div
                    className="h-full bg-[#e50914] transition-[width] duration-75"
                    style={{ width: `${progress * 100}%` }}
                ></div>
            </div>

            {/* Counter */}
            <div className="absolute bottom-3 right-4 text-[#9a9aa5] text-xs z-50">
                {index + 1} / {total}
            </div>
        </div>
    );
};

export default MemoryModal;
