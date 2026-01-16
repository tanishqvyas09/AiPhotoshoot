import Link from 'next/link'
import { Sparkles, Plus, History, Coins } from 'lucide-react'
import { getProfile } from '@/lib/actions/auth'
import { getGenerations } from '@/lib/actions/generate'
import { signOut } from '@/lib/actions/auth'
import { Button } from '@/components/shared/Button'
import { CreditBadge } from '@/components/dashboard/CreditBadge'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const profile = await getProfile()
  
  if (!profile) {
    redirect('/login')
  }

  const generations = await getGenerations()
  const recentGenerations = generations.slice(0, 6)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/10 to-slate-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-gradient-to-br from-amber-600 to-yellow-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent">
                JewelAI
              </span>
            </Link>

            {/* Right Side */}
            <div className="flex items-center space-x-4">
              <CreditBadge credits={profile.credits} />
              <form action={signOut}>
                <Button variant="ghost" size="sm" type="submit">
                  Logout
                </Button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Welcome back! 👋
          </h1>
          <p className="text-slate-600">
            You have {profile.credits} credits remaining
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Generate New */}
          <Link href="/dashboard/generate">
            <div className="bg-gradient-to-br from-amber-600 to-yellow-600 rounded-2xl p-8 text-white hover:scale-[1.02] transition-transform cursor-pointer shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <Plus className="w-12 h-12" />
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                  4 Credits
                </span>
              </div>
              <h2 className="text-2xl font-bold mb-2">Generate Images</h2>
              <p className="text-amber-50">Create stunning jewellery photos with AI</p>
            </div>
          </Link>

          {/* View History */}
          <Link href="/dashboard/history">
            <div className="bg-white rounded-2xl p-8 border-2 border-slate-200 hover:border-amber-600 transition-colors cursor-pointer shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <History className="w-12 h-12 text-slate-700" />
                <span className="text-slate-600 text-sm font-medium">
                  {generations.length} Total
                </span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">View History</h2>
              <p className="text-slate-600">Browse all your generated images</p>
            </div>
          </Link>
        </div>

        {/* Recent Generations */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Recent Generations</h2>
            {generations.length > 6 && (
              <Link href="/dashboard/history">
                <Button variant="ghost" size="sm">View All →</Button>
              </Link>
            )}
          </div>

          {recentGenerations.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-slate-300">
              <Sparkles className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No generations yet</h3>
              <p className="text-slate-600 mb-6">Start creating stunning jewellery images with AI</p>
              <Link href="/dashboard/generate">
                <Button variant="primary" size="md">Create First Generation</Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentGenerations.map((gen) => (
                <div key={gen.id} className="bg-white rounded-xl overflow-hidden shadow-lg border border-slate-200 hover:shadow-xl transition-shadow">
                  {gen.generated_images?.front ? (
                    <img
                      src={gen.generated_images.front}
                      alt={`${gen.jewellery_type} generation`}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                      <Sparkles className="w-12 h-12 text-slate-400" />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-amber-600 uppercase">
                        {gen.jewellery_type}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        gen.status === 'completed' ? 'bg-green-100 text-green-700' :
                        gen.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {gen.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 capitalize">
                      {gen.material} • {gen.style}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      {new Date(gen.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Credits Info */}
        {profile.credits < 4 && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
            <div className="flex items-start space-x-4">
              <Coins className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">Running low on credits</h3>
                <p className="text-amber-800 text-sm mb-3">
                  You need 4 credits to generate a new set of images. Purchase more credits to continue.
                </p>
                <Button variant="primary" size="sm">
                  Buy Credits
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
