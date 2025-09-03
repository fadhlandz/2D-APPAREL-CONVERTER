import React from 'react';

interface LoaderProps {
  title?: string;
  description?: string;
}

export const Loader: React.FC<LoaderProps> = ({
  title = "Generating Illustrations...",
  description = "Your three creative options are being generated one by one.\nThis may take a moment. Please wait."
}) => {
  return (
    <div className="text-center animate-fade-in p-4">
      <svg className="animate-spin h-12 w-12 text-teal-400 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <h3 className="mt-4 text-xl font-semibold text-gray-200">{title}</h3>
      <p className="mt-2 text-sm text-gray-400 whitespace-pre-wrap">{description}</p>
    </div>
  );
};
