// frontend/src/components/MemoryModal.js
import React from 'react';
import { X } from 'lucide-react';

const MemoryModal = ({ memory, onClose }) => {
    if (!memory) return null;

    const { title, description, mediaUrl } = memory;
    const isVideo = mediaUrl.match(/\.(mp4|webm|mov|mkv)$/i);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 transition-opacity">
            <button 
                onClick={onClose} 
                className="absolute top-6 right-6 text-white hover:text-red-500 z-50 transition-colors">
                <X size={32} />
            </button>
            <div className="relative w-full max-w-5xl max-h-screen p-4 flex flex-col items-center">
                {isVideo ? (
                    <video src={mediaUrl} className="max-h-[75vh] w-auto mx-auto shadow-2xl bg-black rounded" controls autoPlay />
                ) : (
                    <img src={mediaUrl} className="max-h-[75vh] w-auto mx-auto shadow-2xl rounded" alt={title} />
                )}
                <div className="mt-6 text-center w-full max-w-2xl px-4">
                    <h2 className="text-3xl font-bold text-white mb-2">{title}</h2>
                    {description && <p className="text-gray-300 text-lg leading-relaxed">{description}</p>}
                </div>
            </div>
        </div>
    );
};

export default MemoryModal;
