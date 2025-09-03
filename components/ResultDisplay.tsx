
import React from 'react';
import { Loader } from './Loader';
import { DownloadIcon } from './icons/DownloadIcon';
import { UpscaleIcon } from './icons/UpscaleIcon';

interface ResultDisplayProps {
  generatedImages: string[] | null;
  isLoading: boolean;
  onUpscale: (base64Image: string, index: number) => void;
  upscalingStatus: Record<number, boolean>;
}

const optionTitles = ["Original Pose", "T-Pose", "Folded"];

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ generatedImages, isLoading, onUpscale, upscalingStatus }) => {
  const handleDownload = (base64Image: string, index: number) => {
    if (!base64Image) return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64Image}`;
    link.download = `2d-apparel-${optionTitles[index].toLowerCase().replace(' ', '-')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAll = () => {
    generatedImages?.forEach((img, index) => {
      setTimeout(() => {
        handleDownload(img, index);
      }, index * 300);
    });
  };
    
  return (
    <div className="w-full flex flex-col items-center justify-center bg-gray-900/50 rounded-lg border-2 border-gray-700 p-4 min-h-[400px] lg:min-h-0 lg:aspect-square">
      {isLoading ? (
        <Loader />
      ) : generatedImages && generatedImages.length > 0 ? (
        <div className="w-full h-full flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-300">Generated Options</h3>
            <button
              onClick={handleDownloadAll}
              className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-500 transition-colors"
              aria-label="Download all images"
            >
              <DownloadIcon className="w-5 h-5" />
              <span>Download All</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-grow">
            {generatedImages.map((img, index) => {
              const isUpscaling = upscalingStatus[index] || false;
              return (
                <div key={index} className="relative group w-full bg-gray-800 rounded-md overflow-hidden border border-gray-600 flex flex-col">
                  <p className="text-center text-sm font-medium py-1.5 bg-gray-900 text-gray-300">{optionTitles[index]}</p>
                  <div className="w-full flex-grow p-2 flex items-center justify-center relative bg-grid">
                      <style>{`.bg-grid { background-image: linear-gradient(45deg, #4a5568 25%, transparent 25%), linear-gradient(-45deg, #4a5568 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #4a5568 75%), linear-gradient(-45deg, transparent 75%, #4a5568 75%); background-size: 20px 20px; background-position: 0 0, 0 10px, 10px -10px, -10px 0px; }`}</style>
                      <img 
                          src={`data:image/png;base64,${img}`} 
                          alt={`Generated 2D apparel - ${optionTitles[index]}`} 
                          className={`w-full h-full object-contain max-h-[200px] md:max-h-full transition-opacity duration-300 ${isUpscaling ? 'opacity-30' : 'opacity-100'}`}
                      />
                      {isUpscaling && (
                          <div className="absolute inset-0 flex items-center justify-center">
                              <div className="animate-spin h-8 w-8 text-teal-400" role="status">
                                  <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                  </svg>
                                  <span className="sr-only">Upscaling...</span>
                              </div>
                          </div>
                      )}
                  </div>
                  <div className="absolute bottom-2 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      onClick={() => onUpscale(img, index)}
                      disabled={isUpscaling}
                      className="flex items-center gap-1.5 bg-black/60 text-white rounded-lg px-3 py-1.5 hover:bg-purple-500/80 text-sm disabled:bg-gray-500/80 disabled:cursor-not-allowed"
                      aria-label={`Upscale ${optionTitles[index]}`}
                    >
                      <UpscaleIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownload(img, index)}
                      className="flex items-center gap-1 bg-black/60 text-white rounded-lg px-3 py-1.5 hover:bg-blue-500/80 text-sm"
                      aria-label={`Download ${optionTitles[index]}`}
                    >
                      <DownloadIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-500">
          <p className="font-semibold">Your 2D image options will appear here</p>
          <p className="text-sm mt-1">Upload an image and click convert.</p>
        </div>
      )}
    </div>
  );
};
