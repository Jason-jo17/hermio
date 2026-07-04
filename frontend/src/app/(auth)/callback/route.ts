import { createServerSupabase } from '@/lib/db/supabase-server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get('next') ?? '/research'

  if (code) {
    const supabase = await createServerSupabase()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return Response.redirect(`${origin}${next}`)
    }
  }

  // return the user to an error page with instructions
  return Response.redirect(`${origin}/login?error=Invalid_link`)
}
