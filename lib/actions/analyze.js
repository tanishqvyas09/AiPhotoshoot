'use server'

import { analyzeJewelryImage as analyzeImage } from '@/lib/utils/imageAnalysis'

/**
 * Server action to analyze jewelry image
 */
export async function analyzeJewelryImage(formData) {
  try {
    const file = formData.get('image')
    
    if (!file) {
      throw new Error('No image file provided')
    }
    
    const analysis = await analyzeImage(file)
    return {
      success: true,
      analysis
    }
  } catch (error) {
    console.error('Analysis error:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
