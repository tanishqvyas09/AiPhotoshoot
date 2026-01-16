/**
 * Dynamic AI Prompt Generator for Jewellery Photography
 * Generates high-quality prompts based on user inputs
 */

export function generatePrompts(config) {
  const { jewelleryType, material, style, background } = config

  // Base prompt components
  const materialDesc = {
    gold: 'luxurious 18k gold',
    silver: 'premium sterling silver',
    diamond: 'brilliant diamond-studded',
    platinum: 'exquisite platinum',
    'rose-gold': 'elegant rose gold',
  }

  const styleDesc = {
    luxury: 'high-end luxury, opulent design, premium craftsmanship',
    minimal: 'minimalist elegance, clean lines, contemporary design',
    traditional: 'traditional craftsmanship, intricate details, heritage design',
    modern: 'modern aesthetic, sleek design, contemporary style',
    vintage: 'vintage-inspired, classic elegance, timeless design',
  }

  const backgroundDesc = {
    white: 'pristine white background, studio lighting',
    marble: 'white marble surface with natural veining, elegant setting',
    lifestyle: 'natural lifestyle setting, soft ambient lighting',
    velvet: 'luxurious dark velvet cushion, dramatic lighting',
    wood: 'premium wooden surface, warm natural lighting',
  }

  const jewelleryName = {
    ring: 'ring',
    necklace: 'necklace',
    bracelet: 'bracelet',
    earrings: 'pair of earrings',
    pendant: 'pendant',
  }

  // Common quality descriptors
  const qualityTerms = 'professional product photography, 8K ultra high resolution, sharp focus, studio quality, ecommerce ready, premium quality, exquisite details, magazine worthy'

  // Generate 4 unique angle prompts
  const prompts = {
    front: `Professional product photography of ${materialDesc[material]} ${jewelleryName[jewelleryType]}, ${styleDesc[style]}, front view angle showcasing the main design, ${backgroundDesc[background]}, ${qualityTerms}, centered composition, symmetrical`,

    side: `Professional product photography of ${materialDesc[material]} ${jewelleryName[jewelleryType]}, ${styleDesc[style]}, elegant side profile view showing depth and dimension, ${backgroundDesc[background]}, ${qualityTerms}, three-quarter angle, artistic composition`,

    closeup: `Extreme macro close-up photography of ${materialDesc[material]} ${jewelleryName[jewelleryType]}, ${styleDesc[style]}, showcasing intricate craftsmanship and fine details, ${backgroundDesc[background]}, ${qualityTerms}, shallow depth of field, premium detailing visible`,

    lifestyle: `Luxury lifestyle photography of ${materialDesc[material]} ${jewelleryName[jewelleryType]}, ${styleDesc[style]}, ${
      jewelleryType === 'ring' ? 'elegantly worn on model hand' :
      jewelleryType === 'necklace' ? 'gracefully displayed on model neck' :
      jewelleryType === 'bracelet' ? 'beautifully worn on model wrist' :
      jewelleryType === 'earrings' ? 'elegantly worn on model ear' :
      'elegantly displayed on model'
    }, natural setting with soft lighting, ${qualityTerms}, aspirational aesthetic, editorial style`,
  }

  return prompts
}

/**
 * Generate a single prompt for testing
 */
export function generateSinglePrompt(config, angle = 'front') {
  const prompts = generatePrompts(config)
  return prompts[angle]
}
