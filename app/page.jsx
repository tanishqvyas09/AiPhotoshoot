import { Hero } from '@/components/landing/Hero'
import { Navbar } from '@/components/shared/Navbar'
import { getUser } from '@/lib/actions/auth'

export default async function HomePage() {
  const user = await getUser()

  return (
    <div className="min-h-screen">
      <Navbar user={user} />
      <Hero />
    </div>
  )
}
