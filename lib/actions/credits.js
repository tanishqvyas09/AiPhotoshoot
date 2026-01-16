'use server'

import { createClient } from '@/lib/supabase/server'
import { getUser } from './auth'

export async function getCredits() {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single()

  return profile?.credits || 0
}

export async function deductCredits(amount, generationId = null) {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) throw new Error('Not authenticated')

  // Get current credits
  const { data: profile } = await supabase
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single()

  if (!profile || profile.credits < amount) {
    throw new Error('Insufficient credits')
  }

  // Deduct credits
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ credits: profile.credits - amount })
    .eq('id', user.id)

  if (updateError) throw updateError

  // Record transaction
  const { error: transactionError } = await supabase
    .from('credit_transactions')
    .insert({
      user_id: user.id,
      amount: -amount,
      type: 'generation',
      generation_id: generationId,
    })

  if (transactionError) throw transactionError

  return profile.credits - amount
}

export async function getCreditHistory() {
  const supabase = await createClient()
  const user = await getUser()

  if (!user) return []

  const { data } = await supabase
    .from('credit_transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  return data || []
}
