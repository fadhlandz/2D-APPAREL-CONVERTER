import React from 'react';
import { AlertIcon } from './icons/AlertIcon';
import { XIcon } from './icons/XIcon';

interface ErrorBannerProps {
  error: string | null;
  onDismiss: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({ error, onDismiss }) => {
  if (!error) {
    return null;
  }

  return (
    <div 
      className="bg-red-900/60 border border-red-600 text-red-100 px-4 py-3 rounded-lg relative mb-6 animate-fade-in flex items-start justify-between" 
      role="alert"
    >
      <div className="flex items-center">
        <AlertIcon className="w-6 h-6 mr-3 text-red-400 flex-shrink-0" />
        <p>
          <strong className="font-bold mr-1">Error:</strong>
          {error}
        </p>
      </div>
      <button
        onClick={onDismiss}
        className="ml-4 -mt-1 -mr-2 p-1 rounded-full hover:bg-red-500/30 transition-colors"
        aria-label="Dismiss"
      >
        <XIcon className="w-5 h-5" />
      </button>
    </div>
  );
};