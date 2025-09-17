import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { HairStyleSet } from './types';
import { HAIR_STYLE_SETS, LOADING_MESSAGES } from './constants';
import { fileToBase64, createImageGrid } from './utils/imageUtils';
import { generateStyledImage } from './services/geminiService';

// --- Helper Components (defined in the same file to keep it concise) ---

interface HeaderProps {
  isResultView: boolean;
}
const Header: React.FC<HeaderProps> = ({ isResultView }) => (
  <header className="text-center py-6 md:py-8">
    <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">
      Trình Tạo Lưới Kiểu Tóc
    </h1>
    <p className={`text-gray-300 mt-3 max-w-2xl mx-auto transition-opacity duration-500 ${isResultView ? 'opacity-0 h-0' : 'opacity-100 h-auto'}`}>
      Tải lên một bức chân dung rõ ràng, chính diện để tạo lưới 3x3 của bạn với 09 kiểu khác nhau.
    </p>
  </header>
);

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imagePreviewUrl: string | null;
}
const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imagePreviewUrl }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-600 hover:border-purple-400 transition-all duration-300">
      {imagePreviewUrl ? (
        <div className="text-center">
          <img src={imagePreviewUrl} alt="Preview" className="max-h-60 rounded-lg shadow-lg mb-4" />
          <p className="text-green-400 font-semibold">Image Loaded!</p>
          <label htmlFor="file-upload" className="cursor-pointer text-sm text-purple-400 hover:underline mt-2 inline-block">
            Choose a different photo
          </label>
          <input id="file-upload" type="file" accept="image/png, image/jpeg" className="hidden" onChange={handleFileChange} />
        </div>
      ) : (
        <>
          <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-lg font-medium text-gray-300">Bấm để tải lên ảnh chân dung của bạn</span>
            <span className="text-sm text-gray-500 mt-1">PNG hoặc JPG</span>
          </label>
          <input id="file-upload" type="file" accept="image/png, image/jpeg" className="hidden" onChange={handleFileChange} />
        </>
      )}
    </div>
  );
};


interface StyleSelectorProps {
  selectedSet: HairStyleSet;
  onSetChange: (set: HairStyleSet) => void;
}
const StyleSelector: React.FC<StyleSelectorProps> = ({ selectedSet, onSetChange }) => (
  <div className="my-6">
    <h3 className="text-lg font-semibold text-center mb-3">Choose a Style Set</h3>
    <div className="flex justify-center gap-2 md:gap-4 bg-gray-800/50 p-2 rounded-xl">
      {Object.values(HairStyleSet).map((set) => (
        <button
          key={set}
          onClick={() => onSetChange(set)}
          className={`px-4 py-2 text-sm md:text-base rounded-lg font-semibold transition-all duration-300 w-full md:w-auto ${
            selectedSet === set ? 'bg-purple-600 text-white shadow-lg' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          {set}
        </button>
      ))}
    </div>
  </div>
);

interface ResultDisplayProps {
  gridImage: string;
  styles: string[];
  onReset: () => void;
}
const ResultDisplay: React.FC<ResultDisplayProps> = ({ gridImage, styles, onReset }) => (
  <div className="w-full max-w-4xl mx-auto animate-fade-in">
    <h2 className="text-3xl font-bold text-center mb-6">Your Hairstyle Grid</h2>
    <div className="bg-gray-800/50 rounded-2xl p-4 shadow-2xl">
      <img src={gridImage} alt="Generated hairstyle grid" className="rounded-xl w-full" />
    </div>
    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
      {styles.map((style, index) => (
        <div key={index} className="bg-gray-800/60 p-3 rounded-lg">
          <span className="font-bold text-purple-400">{index + 1}.</span> {style}
        </div>
      ))}
    </div>
    <div className="mt-8 text-center flex flex-col sm:flex-row justify-center items-center gap-4">
      <a
        href={gridImage}
        download="hairstyle_grid.png"
        className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105"
      >
        Download Grid
      </a>
      <button
        onClick={onReset}
        className="w-full sm:w-auto bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-full transition-transform transform hover:scale-105"
      >
        Try Another Photo
      </button>
    </div>
  </div>
);

interface LoadingOverlayProps {
  message: string;
}
const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => (
  <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
     <div className="w-16 h-16 border-4 border-t-purple-500 border-r-purple-500 border-b-purple-500 border-gray-700 rounded-full animate-spin"></div>
    <p className="text-xl text-white mt-6 font-semibold">{message}</p>
  </div>
);

interface AlertProps {
  message: string;
  onClose: () => void;
}
const Alert: React.FC<AlertProps> = ({ message, onClose }) => (
   <div className="fixed top-5 right-5 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50 animate-fade-in flex items-center gap-4">
    <p>{message}</p>
    <button onClick={onClose} className="bg-red-700 hover:bg-red-800 p-1 rounded-full text-xs">&times;</button>
  </div>
);


// --- Main App Component ---

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [styleSet, setStyleSet] = useState<HairStyleSet>(HairStyleSet.Female);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [error, setError] = useState<string | null>(null);
  const [finalGridImage, setFinalGridImage] = useState<string | null>(null);

  const stylesToGenerate = useMemo(() => HAIR_STYLE_SETS[styleSet], [styleSet]);

  // Fix: Correctly handle setInterval in a React useEffect hook for a browser environment.
  useEffect(() => {
    if (isLoading) {
      let i = 0;
      // In a browser, setInterval returns a number, not a NodeJS.Timeout.
      // This refactored hook correctly handles the interval and its cleanup.
      const intervalId = setInterval(() => {
        i = (i + 1) % LOADING_MESSAGES.length;
        setLoadingMessage(LOADING_MESSAGES[i]);
      }, 2500);
      return () => clearInterval(intervalId);
    }
  }, [isLoading]);

  const handleImageUpload = useCallback(async (file: File) => {
    setSelectedFile(file);
    try {
      const base64 = await fileToBase64(file);
      setImageBase64(base64);
    } catch (err) {
      setError("Không thể đọc được tập tin hình ảnh.");
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!imageBase64 || !selectedFile) {
      setError("Vui lòng upload ảnh trước.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setLoadingMessage(LOADING_MESSAGES[0]);

    try {
      const generationPromises = stylesToGenerate.map(style =>
        generateStyledImage(imageBase64, selectedFile.type, style)
      );
      const generatedImages = await Promise.all(generationPromises);
      
      setLoadingMessage("Đang soạn kiểu tóc cho bạn...");
      const grid = await createImageGrid(generatedImages);
      setFinalGridImage(grid);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Đã xảy ra lỗi không xác định.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [imageBase64, selectedFile, stylesToGenerate]);

  const handleReset = () => {
    setSelectedFile(null);
    setImageBase64(null);
    setFinalGridImage(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4">
      {isLoading && <LoadingOverlay message={loadingMessage} />}
      {error && <Alert message={error} onClose={() => setError(null)} />}
      
      <div className="container mx-auto max-w-4xl">
        <Header isResultView={!!finalGridImage}/>
        <main className="mt-4">
          {finalGridImage ? (
            <ResultDisplay gridImage={finalGridImage} styles={stylesToGenerate} onReset={handleReset} />
          ) : (
            <div className="w-full max-w-lg mx-auto animate-fade-in">
              <ImageUploader onImageUpload={handleImageUpload} imagePreviewUrl={imageBase64} />
              {imageBase64 && (
                <>
                  <StyleSelector selectedSet={styleSet} onSetChange={setStyleSet} />
                  <div className="text-center mt-6">
                    <button
                      onClick={handleGenerate}
                      disabled={isLoading}
                      className="w-full text-xl bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 text-white font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-105 disabled:cursor-not-allowed shadow-lg"
                    >
                      Generate 9 Styles
                    </button>
                    <p className="text-xs text-gray-500 mt-3">Đang chuyển đổi, chờ vài phút...</p>
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}