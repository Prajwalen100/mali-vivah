import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/env'
import { photoUrl } from '@/lib/profile/photos'
import { FeaturedCarousel, type FeaturedCard } from '@/components/home/featured-carousel'
import type { MatchCard } from '@/lib/supabase/database.types'

/**
 * 5 curated community profiles used to ensure visitors always see up to
 * 5 authentic Mali Samaj profiles (3 brides, 2 grooms) even when fewer
 * than 5 are published in the curation table.
 */
const CURATED_PROFILES: Omit<FeaturedCard, 'viewerIsPaid' | 'viewerIsSignedIn'>[] = [
  {
    user_id: 'curated-bride-1',
    name: 'S******',
    gender: 'bride',
    age: 25,
    city: 'Pune',
    education: 'M.Sc, B.Ed',
    occupation: 'Teacher / Academic',
    photo: '/images/profiles/bride-1.jpg',
    verified: true,
    is_boosted: false,
  },
  {
    user_id: 'curated-groom-1',
    name: 'G************',
    gender: 'groom',
    age: 28,
    city: 'Pune',
    education: 'B.E. Civil',
    occupation: 'Government Employee',
    photo: '/images/profiles/groom-1.jpg',
    verified: true,
    is_boosted: false,
  },
  {
    user_id: 'curated-bride-2',
    name: 'P******',
    gender: 'bride',
    age: 26,
    city: 'Nashik',
    education: 'B.Tech IT',
    occupation: 'Software Engineer',
    photo: '/images/profiles/bride-2.jpg',
    verified: true,
    is_boosted: true,
  },
  {
    user_id: 'curated-groom-2',
    name: 'R************',
    gender: 'groom',
    age: 29,
    city: 'Nagpur',
    education: 'MBA, B.Com',
    occupation: 'Business Owner',
    photo: '/images/profiles/groom-2.jpg',
    verified: true,
    is_boosted: false,
  },
  {
    user_id: 'curated-bride-3',
    name: 'A******',
    gender: 'bride',
    age: 24,
    city: 'Chhatrapati Sambhaji Nagar',
    education: 'MBBS',
    occupation: 'Doctor / Healthcare',
    photo: '/images/profiles/bride-3.jpg',
    verified: true,
    is_boosted: true,
  },
]

export function FeaturedProfilesSection() {
  return <FeaturedProfilesSectionInner />
}

async function FeaturedProfilesSectionInner() {
  let viewerIsSignedIn = false
  let viewerIsPaid = false
  let dbCards: FeaturedCard[] = []

  if (isSupabaseConfigured) {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      viewerIsSignedIn = Boolean(user)

      const { data, error } = await supabase.rpc('get_featured_profiles', { p_limit: 8 })
      if (!error && data && Array.isArray(data)) {
        dbCards = (data as MatchCard[]).map((c) => ({
          user_id: c.user_id,
          name: c.name_full ?? c.name,
          gender: c.gender === 'male' ? 'groom' : c.gender === 'female' ? 'bride' : null,
          age: c.age ?? null,
          city: c.city ?? null,
          education: c.education ?? null,
          occupation: c.occupation ?? null,
          photo: photoUrl(c.photo),
          verified: Boolean(c.verified),
          is_boosted: Boolean(c.is_boosted),
          viewerIsPaid: Boolean(c.viewer_is_paid),
          viewerIsSignedIn,
        }))
        if (dbCards.length > 0) {
          viewerIsPaid = dbCards[0].viewerIsPaid
        }
      }
    } catch {
      // Graceful fallback to curated profiles
    }
  }

  // Combine real profiles with curated profiles up to 5 profiles
  const combinedCards: FeaturedCard[] = [...dbCards]
  for (const curated of CURATED_PROFILES) {
    if (combinedCards.length >= 5) break
    const alreadyExists = combinedCards.some(
      (c) =>
        c.user_id.toLowerCase() === curated.user_id.toLowerCase() ||
        c.name.trim().toLowerCase() === curated.name.trim().toLowerCase() ||
        (c.occupation && curated.occupation && c.occupation.toLowerCase() === curated.occupation.toLowerCase())
    )
    if (!alreadyExists) {
      combinedCards.push({
        ...curated,
        viewerIsPaid,
        viewerIsSignedIn,
      })
    }
  }

  return <FeaturedCarousel cards={combinedCards} />
}
