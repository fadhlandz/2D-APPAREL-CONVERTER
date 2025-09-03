
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { editImage, upscaleImage } from './services/geminiService';
import { ErrorBanner } from './components/ErrorBanner';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageBase64, setOriginalImageBase64] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [upscalingStatus, setUpscalingStatus] = useState<Record<number, boolean>>({});

  const handleImageUpload = (file: File) => {
    setOriginalImage(file);
    setGeneratedImages(null);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleConvertTo2D = useCallback(async () => {
    if (!originalImageBase64 || !originalImage) return;

    setIsLoading(true);
    setError(null);
    setGeneratedImages(null);

    try {
      const base64Data = originalImageBase64.split(',')[1];
      const mimeType = originalImage.type;

      const resultBase64Array = await editImage(base64Data, mimeType);
      setGeneratedImages(resultBase64Array);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [originalImageBase64, originalImage]);

  const handleUpscale = useCallback(async (base64Image: string, index: number) => {
    setUpscalingStatus(prev => ({ ...prev, [index]: true }));
    setError(null);

    try {
      // The generated images are PNGs, so we can assume the mime type.
      const upscaledImageBase64 = await upscaleImage(base64Image, 'image/png');

      setGeneratedImages(prevImages => {
        if (!prevImages) return null;
        const newImages = [...prevImages];
        newImages[index] = upscaledImageBase64;
        return newImages;
      });

    } catch (err) {
      console.error("Upscale Error:", err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred during upscaling.';
      setError(errorMessage);
    } finally {
      setUpscalingStatus(prev => ({ ...prev, [index]: false }));
    }
  }, []);

  const handleClear = () => {
    setOriginalImage(null);
    setOriginalImageBase64(null);
    setGeneratedImages(null);
    setError(null);
    setIsLoading(false);
    setUpscalingStatus({});
  };

  const handleDismissError = () => {
    setError(null);
  };

  return (
    <>
      <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
        <div className="container mx-auto p-4 md:p-8">
          <header className="text-center mb-8 md:mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
              2D Apparel Converter AI
            </h1>
            <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
              Upload a photo of any clothing, and our AI will transform it into a professional 2D flat illustration with a transparent background.
            </p>
          </header>

          <main className="bg-gray-800/50 rounded-2xl shadow-2xl p-6 md:p-8 border border-gray-700">
            <ErrorBanner error={error} onDismiss={handleDismissError} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="flex flex-col space-y-6">
                <h2 className="text-2xl font-semibold text-gray-100 border-b-2 border-teal-500 pb-2">1. Upload Your Image</h2>
                <ImageUploader 
                  onImageUpload={handleImageUpload} 
                  originalImageBase64={originalImageBase64}
                  onClear={handleClear}
                />
                 <button
                  onClick={handleConvertTo2D}
                  disabled={!originalImageBase64 || isLoading}
                  className="w-full mt-4 flex items-center justify-center text-lg font-semibold rounded-lg px-6 py-4 bg-teal-600 hover:bg-teal-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-teal-500/50 shadow-lg"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Converting...
                    </>
                  ) : (
                    '✨ Convert to 2D'
                  )}
                </button>
              </div>
              
              <div className="flex flex-col space-y-6">
                <h2 className="text-2xl font-semibold text-gray-100 border-b-2 border-blue-500 pb-2">2. View & Upscale Results</h2>
                <ResultDisplay
                  generatedImages={generatedImages}
                  isLoading={isLoading}
                  onUpscale={handleUpscale}
                  upscalingStatus={upscalingStatus}
                />
              </div>
            </div>
          </main>
          
          <footer className="text-center mt-12 text-gray-500">
              <p>Powered by Gemini API</p>
          </footer>
        </div>
      </div>
    </>
  );
};

export default App;
