'use server'

import { createClient } from '@/lib/supabase/server'
import { getUser } from './auth'
import { deductCredits } from './credits'
import { uploadOriginalImage, saveGeneratedImage } from '@/lib/utils/storage'
import { generatePrompts } from '@/lib/utils/prompts'
import { revalidatePath } from 'next/cache'
import { GoogleGenAI } from '@google/genai'

/**
 * Main generation function
 * Orchestrates the entire image generation workflow
 */
export async function generateJewelleryImages(formData) {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) throw new Error('Not authenticated')

  try {
    // 1. Parse form data
    const jewelleryType = formData.get('jewelleryType')
    const material = formData.get('material')
    const style = formData.get('style')
    const background = formData.get('background')
    const description = formData.get('description') || ''
    const imageFile = formData.get('image')

    // 2. Validate inputs
    if (!imageFile || !jewelleryType || !material || !style || !background) {
      throw new Error('Missing required fields')
    }

    // 3. Check credits (need 4 credits for 4 images)
    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single()

    if (!profile || profile.credits < 4) {
      throw new Error('Insufficient credits. You need 4 credits to generate images.')
    }

    // 4. Upload original image
    const { url: originalImageUrl } = await uploadOriginalImage(imageFile, user.id)

    // 5. Create generation record
    const config = { jewelleryType, material, style, background }
    const prompts = generatePrompts(config)

    const { data: generation, error: genError } = await supabase
      .from('generations')
      .insert({
        user_id: user.id,
        jewellery_type: jewelleryType,
        material,
        style,
        background,
        original_image_url: originalImageUrl,
        ai_prompt: JSON.stringify(prompts),
        ai_description: description,
        status: 'pending',
      })
      .select()
      .single()

    if (genError) throw genError

    // 6. Generate images with Google Gemini (4 angles)
    const angles = ['front', 'side', 'closeup', 'lifestyle']
    const generatedUrls = {}

    for (const angle of angles) {
      try {
        const imageUrl = await generateWithGemini(prompts[angle], originalImageUrl, user.id, generation.id, angle)
        generatedUrls[angle] = imageUrl
      } catch (error) {
        console.error(`Failed to generate ${angle} view:`, error)
        // Store null for failed generations
        generatedUrls[angle] = null
      }
    }

    // 7. Update generation with results
    const { error: updateError } = await supabase
      .from('generations')
      .update({
        generated_images: generatedUrls,
        status: 'completed',
      })
      .eq('id', generation.id)

    if (updateError) throw updateError

    // 8. Deduct credits
    await deductCredits(4, generation.id)

    // 9. Revalidate dashboard
    revalidatePath('/dashboard')

    return {
      success: true,
      generationId: generation.id,
      images: generatedUrls,
      prompts: prompts,
    }
  } catch (error) {
    console.error('Generation error:', error)
    return {
      success: false,
      error: error.message,
    }
  }
}

/**
 * Google Gemini API Integration
 * Generates images using Gemini 2.5 Flash Image model
 */
async function generateWithGemini(prompt, originalImageUrl, userId, generationId, angle) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY

  if (!GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY not found - using placeholder')
    return `https://placehold.co/1024x1024/f59e0b/white?text=${encodeURIComponent('Add GEMINI_API_KEY')}`
  }

  try {
    console.log(`Generating ${angle} view with Gemini 2.5 Flash Image...`)

    // Fetch the original image and convert to base64
    const imageResponse = await fetch(originalImageUrl)
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch original image: ${imageResponse.status}`)
    }
    const imageBuffer = await imageResponse.arrayBuffer()
    const base64Image = Buffer.from(imageBuffer).toString('base64')
    
    // Detect mime type from URL or default to jpeg
    const mimeType = originalImageUrl.includes('.png') ? 'image/png' : 'image/jpeg'

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY })

    const fullPrompt = `Based on this jewelry image, generate a ${angle} view. ${prompt}. 
                        Maintain the same jewelry piece, material, and style. 
                        Create a professional product photo with studio lighting, clean background, 
                        sharp focus, photorealistic, 8K resolution.`

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Image
              }
            },
            {
              text: fullPrompt
            }
          ]
        }
      ],
    })

    console.log(`Gemini response received for ${angle}`)

    // Extract the generated image from response
    let generatedImageData = null
    
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          generatedImageData = part.inlineData.data
          break
        }
      }
    }
    
    if (!generatedImageData) {
      console.error(`No image in Gemini response for ${angle}`)
      throw new Error('No image generated by Gemini')
    }

    // Convert base64 to buffer and upload to Supabase storage
    const generatedImageBuffer = Buffer.from(generatedImageData, 'base64')
    const imageUrl = await saveGeneratedImage(generatedImageBuffer, userId, generationId, angle)
    
    console.log(`Successfully generated and saved ${angle} view: ${imageUrl}`)
    return imageUrl
    
  } catch (error) {
    console.error(`Gemini generation error (${angle}):`, error.message)
    // Return placeholder on error with error indication
    return `https://placehold.co/1024x1024/ef4444/white?text=${encodeURIComponent('Generation Failed')}`
  }
}

/**
 * Get user's generation history
 */
export async function getGenerations() {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) return []

  const { data } = await supabase
    .from('generations')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return data || []
}

/**
 * Get single generation details
 */
export async function getGeneration(id) {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) return null

  const { data } = await supabase
    .from('generations')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  return data
}
