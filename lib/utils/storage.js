import { createClient } from '@/lib/supabase/server'

/**
 * Upload original jewellery image to private uploads bucket
 * Path format: {userId}/{timestamp}_{filename}
 */
export async function uploadOriginalImage(file, userId) {
  const supabase = await createClient()
  
  const timestamp = Date.now()
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}/${timestamp}_original.${fileExt}`

  const { data, error } = await supabase.storage
    .from('uploads')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) throw error

  // Get private URL (requires authentication)
  const { data: { signedUrl } } = await supabase.storage
    .from('uploads')
    .createSignedUrl(fileName, 60 * 60 * 24 * 7) // 7 days

  return {
    path: data.path,
    url: signedUrl,
  }
}

/**
 * Save generated image to public bucket
 * Path format: {userId}/{generationId}/{angle}.png
 * Accepts either a File object or a Buffer
 */
export async function saveGeneratedImage(fileOrBuffer, userId, generationId, angle) {
  const supabase = await createClient()
  
  const fileName = `${userId}/${generationId}/${angle}.png`

  // Handle both File and Buffer inputs
  const uploadData = fileOrBuffer instanceof Buffer ? fileOrBuffer : fileOrBuffer

  const { data, error } = await supabase.storage
    .from('generated')
    .upload(fileName, uploadData, {
      contentType: 'image/png',
      cacheControl: '31536000', // 1 year
      upsert: true, // Changed to true to allow overwrites
    })

  if (error) {
    console.error('Storage upload error:', error)
    throw error
  }

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('generated')
    .getPublicUrl(fileName)

  return urlData.publicUrl
}

/**
 * Get public URL for generated image
 */
export async function getGeneratedImageUrl(path) {
  const supabase = await createClient()
  
  const { data } = supabase.storage
    .from('generated')
    .getPublicUrl(path)

  return data.publicUrl
}

/**
 * Delete generated images for a generation
 */
export async function deleteGeneratedImages(userId, generationId) {
  const supabase = await createClient()
  
  const { error } = await supabase.storage
    .from('generated')
    .remove([
      `${userId}/${generationId}/front.png`,
      `${userId}/${generationId}/side.png`,
      `${userId}/${generationId}/closeup.png`,
      `${userId}/${generationId}/lifestyle.png`,
    ])

  if (error) throw error
}
