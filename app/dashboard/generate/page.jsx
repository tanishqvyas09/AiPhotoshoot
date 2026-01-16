'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Sparkles, ArrowLeft, Loader2, Eye, Wand2 } from 'lucide-react'
import { Button } from '@/components/shared/Button'
import { UploadZone } from '@/components/dashboard/UploadZone'
import { generateJewelleryImages } from '@/lib/actions/generate'
import { analyzeJewelryImage } from '@/lib/actions/analyze'
import { useRouter } from 'next/navigation'

export default function GeneratePage() {
  const router = useRouter()
  const [selectedFile, setSelectedFile] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState(null)
  const [analysis, setAnalysis] = useState(null)

  const handleFileSelect = async (file) => {
    setSelectedFile(file)
    setAnalysis(null)
    setError(null)

    if (file) {
      // Automatically analyze the image
      setIsAnalyzing(true)
      try {
        const formData = new FormData()
        formData.append('image', file)
        
        const result = await analyzeJewelryImage(formData)
        if (result.success) {
          setAnalysis(result.analysis)
        } else {
          setError(result.error || 'Failed to analyze image')
        }
      } catch (err) {
        setError('Failed to analyze image: ' + err.message)
      } finally {
        setIsAnalyzing(false)
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsGenerating(true)
    setError(null)

    try {
      const formData = new FormData()
      
      // Add file and analysis data
      if (selectedFile) {
        formData.set('image', selectedFile)
      }
      
      if (analysis) {
        formData.set('jewelleryType', analysis.jewelleryType)
        formData.set('material', analysis.material)
        formData.set('style', analysis.style)
        formData.set('background', analysis.background)
        formData.set('description', analysis.description)
      }
      
      const result = await generateJewelleryImages(formData)

      if (result.success) {
        router.push('/dashboard/history')
      } else {
        setError(result.error || 'Failed to generate images')
      }
    } catch (err) {
      setError(err.message || 'An error occurred')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/10 to-slate-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <ArrowLeft className="w-5 h-5 text-slate-600" />
              <span className="font-medium text-slate-600">Back to Dashboard</span>
            </Link>
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-br from-amber-600 to-yellow-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent">
                JewelAI
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Generate Jewellery Images
          </h1>
          <p className="text-slate-600">
            Upload your jewelry photo • AI analyzes and generates 4 professional images • 4 credits per generation
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-lg p-4">
              <p className="text-red-800 font-medium">{error}</p>
            </div>
          )}

          {/* Upload Section */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              <span className="bg-amber-600 text-white w-6 h-6 rounded-full inline-flex items-center justify-center text-sm mr-2">1</span>
              Upload Jewelry Image
            </h2>
            <UploadZone onFileSelect={handleFileSelect} />
            
            {/* Analyzing indicator */}
            {isAnalyzing && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center space-x-3">
                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                <div>
                  <p className="text-blue-900 font-medium">Analyzing your jewelry...</p>
                  <p className="text-blue-700 text-sm">AI is detecting type, material, and style</p>
                </div>
              </div>
            )}

            {/* Analysis Results */}
            {analysis && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Eye className="w-5 h-5 text-green-600 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-green-900 mb-2">AI Analysis Complete</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                      <div>
                        <span className="text-green-700 font-medium">Type:</span>
                        <span className="text-green-900 ml-2 capitalize">{analysis.jewelleryType}</span>
                      </div>
                      <div>
                        <span className="text-green-700 font-medium">Material:</span>
                        <span className="text-green-900 ml-2 capitalize">{analysis.material}</span>
                      </div>
                      <div>
                        <span className="text-green-700 font-medium">Style:</span>
                        <span className="text-green-900 ml-2 capitalize">{analysis.style}</span>
                      </div>
                      <div>
                        <span className="text-green-700 font-medium">Background:</span>
                        <span className="text-green-900 ml-2 capitalize">{analysis.background}</span>
                      </div>
                    </div>
                    <p className="text-green-800 text-sm italic">{analysis.description}</p>
                    {analysis.detectedFeatures && analysis.detectedFeatures.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {analysis.detectedFeatures.map((feature, idx) => (
                          <span key={idx} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                            {feature}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* AI Prompts Preview */}
          {analysis && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                <span className="bg-amber-600 text-white w-6 h-6 rounded-full inline-flex items-center justify-center text-sm mr-2">2</span>
                AI Generation Prompts
              </h2>
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-start space-x-3 mb-3">
                  <Wand2 className="w-5 h-5 text-purple-600 mt-0.5" />
                  <div>
                    <p className="text-purple-900 font-medium mb-1">AI-Generated Prompts Ready</p>
                    <p className="text-purple-700 text-sm">
                      Based on the analysis, we'll generate 4 professional images: Front View, Side View, Close-up, and Lifestyle Shot
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Output Preview */}
          {analysis && (
            <div className="mb-8 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-6 border border-amber-200">
              <h3 className="font-semibold text-amber-900 mb-3">What you'll get:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['Front View', 'Side View', 'Close-up', 'Lifestyle'].map((view) => (
                  <div key={view} className="bg-white rounded-lg p-3 text-center border border-amber-200">
                    <Sparkles className="w-6 h-6 text-amber-600 mx-auto mb-1" />
                    <p className="text-xs font-medium text-slate-700">{view}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generate Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={!selectedFile || !analysis || isGenerating || isAnalyzing}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating Images...
              </>
            ) : isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing Image...
              </>
            ) : !analysis ? (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Upload Image to Analyze
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate 4 Images (4 Credits)
              </>
            )}
          </Button>

          <p className="text-center text-xs text-slate-500 mt-4">
            Generation typically takes 30-60 seconds
          </p>
        </form>
      </div>
    </div>
  )
}
