"use client";

import { useEffect, useRef, useState } from "react";

export function DragDropInput({ name, label, accept, multiple = false }: { name: string, label: string, accept: string, multiple?: boolean }) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Generate object URLs for previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews(newPreviews);
    
    // Cleanup function to revoke object URLs
    return () => {
      newPreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [files]);

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const syncInputFiles = (newFiles: File[]) => {
    setFiles(newFiles);
    if (inputRef.current) {
      const dt = new DataTransfer();
      newFiles.forEach(f => dt.items.add(f));
      inputRef.current.files = dt.files;
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      syncInputFiles(multiple ? [...files, ...droppedFiles] : droppedFiles);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      syncInputFiles(multiple ? [...files, ...selectedFiles] : selectedFiles);
    }
  };

  const removeFile = (e: React.MouseEvent, indexToRemove: number) => {
    e.stopPropagation();
    e.preventDefault();
    const newFiles = files.filter((_, i) => i !== indexToRemove);
    syncInputFiles(newFiles);
  };

  return (
    <div className="block font-[Arial,sans-serif]">
      <span className="mb-1 block text-sm font-bold text-black/70">{label}</span>
      <div 
        className={`relative flex flex-col items-center justify-center w-full min-h-[6rem] p-4 rounded-2xl border-2 border-dashed transition-all ${dragActive ? 'border-black bg-black/5' : 'border-black/20 bg-white/70 hover:bg-white/90 hover:border-black/40'} ${files.length === 0 ? 'cursor-pointer' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={(e) => {
          if (files.length === 0) inputRef.current?.click();
        }}
      >
        <input 
          ref={inputRef}
          type="file" 
          name={name} 
          accept={accept} 
          multiple={multiple} 
          onChange={handleChange}
          className="hidden" 
        />
        {files.length > 0 ? (
          <div className="w-full">
            <div className="flex flex-wrap gap-4 mb-4 justify-center">
              {previews.map((preview, i) => (
                <div key={`${files[i].name}-${i}`} className="relative group w-24 h-24 rounded-lg overflow-hidden border border-black/10 shadow-sm bg-black/5 flex items-center justify-center">
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                  <button 
                    type="button" 
                    onClick={(e) => removeFile(e, i)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                  >
                    ×
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[9px] px-1 truncate py-0.5">
                    {files[i].name}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-2">
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className="text-xs font-bold text-black/60 bg-black/5 px-3 py-1.5 rounded-full hover:bg-black/10 transition-colors"
              >
                + Add more images
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center pointer-events-none">
            <p className="font-bold text-sm text-black/60">Click or drag files here</p>
            <p className="text-xs text-black/40 mt-1">Accepts <i className="italic">{accept.replace(/image\//g, '').replace(/,/g, ', ')}</i></p>
          </div>
        )}
      </div>
    </div>
  );
}
