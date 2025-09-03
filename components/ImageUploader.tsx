
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';
import { XCircleIcon } from './icons/XCircleIcon';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  originalImageBase64: string | null;
  onClear: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, originalImageBase64, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageUpload(file);
      } else {
        alert('Please upload a valid image file (PNG, JPG, etc.).');
      }
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [onImageUpload]);

  return (
    <div className="w-full">
      {originalImageBase64 ? (
        <div className="relative group w-full aspect-square bg-gray-900 rounded-lg overflow-hidden border-2 border-gray-700">
          <img src={originalImageBase64} alt="Original apparel" className="w-full h-full object-contain" />
          <button
            onClick={onClear}
            className="absolute top-3 right-3 bg-black/60 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-red-500/80"
            aria-label="Clear image"
          >
            <XCircleIcon className="w-6 h-6" />
          </button>
        </div>
      ) : (
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`relative w-full aspect-square flex flex-col items-center justify-center bg-gray-900/50 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-300 ${isDragging ? 'border-teal-400 bg-gray-700' : 'border-gray-600 hover:border-teal-500'}`}
        >
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="text-center">
            <UploadIcon className={`w-12 h-12 mx-auto mb-4 text-gray-500 transition-colors duration-300 ${isDragging ? 'text-teal-400' : ''}`} />
            <p className="font-semibold text-gray-300">Drag & drop your image here</p>
            <p className="text-sm text-gray-500">or click to browse</p>
          </div>
        </div>
      )}
    </div>
  );
};
