'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { saveAs } from 'file-saver';
import Image from 'next/image';

export default function Home() {
  const [isConverting, setIsConverting] = useState(false);
  const [convertedFile, setConvertedFile] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    
    if (acceptedFiles.length === 0) {
      return;
    }
    
    const selectedFile = acceptedFiles[0];
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'text/html'];
    const allowedExtensions = ['.pdf', '.docx', '.txt', '.html'];
    
    const fileExtension = selectedFile.name.toLowerCase().slice(selectedFile.name.lastIndexOf('.'));
    
    if (!allowedTypes.includes(selectedFile.type) && !allowedExtensions.includes(fileExtension)) {
      setError('File type not supported. Please upload PDF, DOCX, TXT, or HTML files.');
      return;
    }
    
    setFile(selectedFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/html': ['.html']
    },
    maxFiles: 1,
    multiple: false
  });

  const handleConversion = async () => {
    if (!file) return;
    
    setIsConverting(true);
    setError(null);
    
    try {
      // Create a FormData object to send the file to the server
      const formData = new FormData();
      formData.append('file', file);
      
      // Send the file to the server for conversion
      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'An error occurred during conversion');
      }
      
      setConvertedFile(data.filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during conversion. Please try again.');
      console.error('Conversion error:', err);
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = async () => {
    if (!convertedFile) return;
    
    try {
      // Fetch the converted file from the server
      const response = await fetch(`/api/download/${convertedFile}`);
      
      if (!response.ok) {
        throw new Error('Failed to download the file');
      }
      
      const blob = await response.blob();
      saveAs(blob, convertedFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during download. Please try again.');
      console.error('Download error:', err);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-between p-4 md:p-8">
      <header className="w-full max-w-5xl flex justify-center mb-4 md:mb-8">
        <h1 className="text-3xl md:text-4xl font-bold">EPUB Converter</h1>
      </header>

      <main className="flex flex-col items-center justify-center w-full flex-1 px-2 md:px-4 text-center max-w-5xl">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 md:p-8 w-full max-w-3xl">
          <h2 className="text-xl md:text-2xl font-semibold mb-4 md:mb-6">Convert your files to EPUB format</h2>
          
          {!convertedFile ? (
            <div>
              <div 
                {...getRootProps()} 
                className={`dropzone-container border-2 border-dashed rounded-lg p-6 md:p-12 cursor-pointer transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'}`}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center space-y-2 md:space-y-4">
                  <svg className="w-12 h-12 md:w-16 md:h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                  </svg>
                  {isDragActive ? (
                    <p className="text-base md:text-lg">Drop the file here...</p>
                  ) : (
                    <>
                      <p className="text-base md:text-lg">Drag and drop your file here, or click to select</p>
                      <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Supports: PDF, DOCX, TXT, HTML</p>
                    </>
                  )}
                </div>
              </div>
              
              {error && (
                <div className="mt-3 md:mt-4 text-red-500 text-sm md:text-base">
                  {error}
                </div>
              )}
              
              {file && (
                <div className="mt-4 md:mt-6">
                  <div className="file-card">
                    <div className="flex items-center">
                      <svg className="w-6 h-6 md:w-8 md:h-8 text-gray-500 mr-2 md:mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                      </svg>
                      <div className="text-left">
                        <p className="font-medium truncate max-w-[150px] sm:max-w-[200px] md:max-w-xs text-sm md:text-base">{file.name}</p>
                        <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">{(file.size / 1024).toFixed(2)} KB</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setFile(null)}
                      className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                      <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                    </button>
                  </div>
                  
                  <button 
                    className="button-primary mt-4 md:mt-6 w-full text-sm md:text-base py-2"
                    onClick={handleConversion}
                    disabled={isConverting}
                  >
                    {isConverting ? (
                      <div className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 md:h-5 md:w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Converting...
                      </div>
                    ) : 'Convert to EPUB'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4 md:space-y-6">
              <div className="flex items-center justify-center w-12 h-12 md:w-16 md:h-16 bg-green-100 dark:bg-green-900 rounded-full">
                <svg className="w-6 h-6 md:w-8 md:h-8 text-green-600 dark:text-green-300 success-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h3 className="text-lg md:text-xl font-medium">Conversion Complete!</h3>
              <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">Your file has been successfully converted to EPUB format.</p>
              <button 
                className="button-primary text-sm md:text-base py-2"
                onClick={handleDownload}
              >
                Download EPUB
              </button>
              <button 
                className="button-secondary text-sm md:text-base py-2"
                onClick={() => {
                  setConvertedFile(null);
                  setFile(null);
                }}
              >
                Convert Another File
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="w-full max-w-5xl flex justify-center mt-4 md:mt-8 text-xs md:text-sm text-gray-500 dark:text-gray-400">
        <p>© {new Date().getFullYear()} EPUB Converter - A simple tool to convert your files to EPUB format</p>
      </footer>
    </div>
  );
}
