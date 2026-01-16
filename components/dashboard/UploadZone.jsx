'use client'

import { useState } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

export function UploadZone({ onFileSelect }) {
  const [preview, setPreview] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)

  const handleFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
      setSelectedFile(file)
      onFileSelect(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleChange = (e) => {
    const file = e.target.files[0]
    handleFile(file)
  }

  const clearFile = () => {
    setPreview(null)
    setSelectedFile(null)
    onFileSelect(null)
  }

  return (
    <div>
      {!preview ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
            isDragging 
              ? 'border-amber-600 bg-amber-50' 
              : 'border-slate-300 hover:border-amber-600 hover:bg-amber-50/50'
          }`}
        >
          <input
            type="file"
            id="image"
            name="image"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
            required
          />
          <label htmlFor="image" className="cursor-pointer">
            <div className="bg-gradient-to-br from-amber-600 to-yellow-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <p className="text-lg font-semibold text-slate-900 mb-2">
              Upload Jewellery Photo
            </p>
            <p className="text-sm text-slate-600">
              Drag and drop or click to browse
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Supports: JPG, PNG, WEBP (Max 10MB)
            </p>
          </label>
        </div>
      ) : (
        <div className="relative">
          {/* Hidden input that maintains the file for form submission */}
          <input
            type="file"
            name="image"
            className="hidden"
            onChange={handleChange}
            ref={(input) => {
              if (input && selectedFile) {
                const dataTransfer = new DataTransfer()
                dataTransfer.items.add(selectedFile)
                input.files = dataTransfer.files
              }
            }}
          />
          <img
            src={preview}
            alt="Preview"
            className="w-full h-64 object-cover rounded-xl border-2 border-slate-200"
          />
          <button
            type="button"
            onClick={clearFile}
            className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center space-x-2">
            <ImageIcon className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-600">Image uploaded</span>
          </div>
        </div>
      )}
    </div>
  )
}
