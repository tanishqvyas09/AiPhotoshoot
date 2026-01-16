/**
 * Analyze jewelry image using Google Gemini Vision API
 * Detects jewelry type, material, style, and suggests background
 */
export async function analyzeJewelryImage(imageFile) {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY

  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY not configured')
  }

  try {
    // Convert image to base64
    const imageBuffer = await imageFile.arrayBuffer()
    const base64Image = Buffer.from(imageBuffer).toString('base64')
    const mimeType = imageFile.type

    // Use Gemini Vision to analyze the jewelry
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Analyze this jewelry image and provide a JSON response with the following structure:
{
  "jewelleryType": "ring|necklace|bracelet|earrings|pendant",
  "material": "gold|silver|diamond|platinum|rose-gold",
  "style": "luxury|minimal|traditional|modern|vintage",
  "background": "white|marble|lifestyle|velvet|wood",
  "description": "Brief description of the jewelry piece",
  "detectedFeatures": ["feature1", "feature2", "feature3"]
}

Carefully analyze the jewelry and determine:
- Type: What kind of jewelry is it?
- Material: What material does it appear to be made of? (look for gold, silver, platinum colors)
- Style: What style category best fits? (luxury, minimal, traditional, modern, vintage)
- Background: What background would complement this piece best?
- Description: A brief natural description
- Features: List 3-5 key visual features you notice

Respond ONLY with valid JSON, no other text.`
                },
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: base64Image
                  }
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1024,
          }
        }),
      }
    )

    if (!response.ok) {
      const errorData = await response.text()
      console.error('Gemini Vision API error:', errorData)
      throw new Error(`Vision API error: ${response.status}`)
    }

    const data = await response.json()
    const textResponse = data.candidates[0]?.content?.parts[0]?.text

    if (!textResponse) {
      throw new Error('No analysis response from Gemini')
    }

    // Parse JSON response
    const jsonMatch = textResponse.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('Could not parse analysis response')
    }

    const analysis = JSON.parse(jsonMatch[0])
    
    return {
      jewelleryType: analysis.jewelleryType || 'ring',
      material: analysis.material || 'gold',
      style: analysis.style || 'luxury',
      background: analysis.background || 'white',
      description: analysis.description || 'Jewelry piece',
      detectedFeatures: analysis.detectedFeatures || []
    }
  } catch (error) {
    console.error('Image analysis error:', error)
    throw error
  }
}
