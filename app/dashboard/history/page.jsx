import Link from 'next/link'
import { Sparkles, ArrowLeft, Download } from 'lucide-react'
import { getGenerations } from '@/lib/actions/generate'
import { getProfile } from '@/lib/actions/auth'
import { Button } from '@/components/shared/Button'
import { CreditBadge } from '@/components/dashboard/CreditBadge'
import { redirect } from 'next/navigation'

export default async function HistoryPage() {
  const profile = await getProfile()
  
  if (!profile) {
    redirect('/login')
  }

  const generations = await getGenerations()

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
            <div className="flex items-center space-x-4">
              <CreditBadge credits={profile.credits} />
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
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Generation History
          </h1>
          <p className="text-slate-600">
            View all your {generations.length} generated image sets
          </p>
        </div>

        {generations.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-slate-300">
            <Sparkles className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No generations yet</h3>
            <p className="text-slate-600 mb-6">Start creating stunning jewellery images with AI</p>
            <Link href="/dashboard/generate">
              <Button variant="primary" size="md">Create First Generation</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {generations.map((gen) => (
              <div key={gen.id} className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 px-6 py-4 border-b border-amber-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className="text-lg font-semibold text-slate-900 capitalize">
                          {gen.jewellery_type}
                        </h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          gen.status === 'completed' ? 'bg-green-100 text-green-700' :
                          gen.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {gen.status}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 capitalize">
                        {gen.material} • {gen.style} • {gen.background} background
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600">
                        {new Date(gen.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(gen.created_at).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Images Grid */}
                {gen.status === 'completed' && gen.generated_images ? (
                  <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {['front', 'side', 'closeup', 'lifestyle'].map((angle) => (
                        <div key={angle} className="space-y-2">
                          <div className="relative group">
                            {gen.generated_images[angle] ? (
                              <>
                                <img
                                  src={gen.generated_images[angle]}
                                  alt={`${angle} view`}
                                  className="w-full h-48 object-cover rounded-lg border-2 border-slate-200"
                                />
                                <a
                                  href={gen.generated_images[angle]}
                                  download={`${gen.jewellery_type}-${angle}.png`}
                                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center"
                                >
                                  <Download className="w-8 h-8 text-white" />
                                </a>
                              </>
                            ) : (
                              <div className="w-full h-48 bg-slate-100 rounded-lg flex items-center justify-center">
                                <span className="text-slate-400 text-sm">Failed</span>
                              </div>
                            )}
                          </div>
                          <p className="text-xs font-medium text-center text-slate-600 capitalize">
                            {angle} View
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Download All Button */}
                    <div className="mt-6 text-center">
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Download All Images
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <div className="animate-pulse">
                      <Sparkles className="w-12 h-12 text-amber-600 mx-auto mb-3" />
                      <p className="text-slate-600">
                        {gen.status === 'pending' ? 'Generating images...' : 'Generation failed'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
