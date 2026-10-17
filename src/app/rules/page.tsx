import { redirect } from 'next/navigation'

/**
 * Rules and member conduct redirect to the relevant section in Terms and Conditions.
 */
export default function RulesPage() {
  redirect('/terms-and-conditions#member-conduct-and-responsibilities')
}
