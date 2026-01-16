import Link from 'next/link'
import { Sparkles, Zap, Shield } from 'lucide-react'
import { Button } from '@/components/shared/Button'

export function Hero() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-amber-50/20 to-slate-50">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-400/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center">
        {/* Badge */}
        <div className="inline-flex items-center space-x-2 bg-amber-100 text-amber-900 px-4 py-2 rounded-full text-sm font-medium mb-8">
          <Sparkles className="w-4 h-4" />
          <span>AI-Powered Jewellery Photography</span>
        </div>

        {/* Main headline */}
        <h1 className="text-5xl md:text-7xl font-bold text-slate-900 mb-6 leading-tight">
          Transform Your Jewellery
          <br />
          <span className="bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent">
            Into Stunning Visuals
          </span>
        </h1>

        {/* Subheadline */}
        <p className="text-xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed">
          Upload your jewellery photo and instantly generate 4 professional, 
          ecommerce-ready product images with AI. No photographer needed.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link href="/signup">
            <Button variant="primary" size="lg">
              Start Free - Get 10 Credits
            </Button>
          </Link>
          <Link href="#features">
            <Button variant="outline" size="lg">
              See How It Works
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="bg-gradient-to-br from-amber-600 to-yellow-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">4 Angles Instantly</h3>
            <p className="text-slate-600">Generate front, side, close-up, and lifestyle shots in seconds</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="bg-gradient-to-br from-amber-600 to-yellow-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">AI-Powered Quality</h3>
            <p className="text-slate-600">Professional-grade images optimized for ecommerce platforms</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="bg-gradient-to-br from-amber-600 to-yellow-600 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">10 Free Credits</h3>
            <p className="text-slate-600">Start generating stunning images immediately, no credit card required</p>
          </div>
        </div>
      </div>
    </div>
  )
}
