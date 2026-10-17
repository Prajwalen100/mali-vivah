import type { Metadata } from 'next'
import { Suspense } from 'react'
import { RegisterForm } from '@/components/auth/register-form'

export const metadata: Metadata = {
  title: 'Register',
  description: 'Create a free account on Mali Vivah — verified matrimony for the Mali Samaj.',
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams?: { next?: string }
}) {
  return (
    <Suspense fallback={<div className="container-page py-16 text-center text-stone-500">Loading…</div>}>
      <RegisterForm next={searchParams?.next} />
    </Suspense>
  )
}
