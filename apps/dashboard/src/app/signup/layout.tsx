import { redirectIfSignedIn } from '@/lib/redirect-if-signed-in';

// The page itself is a client component (the form), so the check lives in this
// server layout, which runs first on every request.
export const dynamic = 'force-dynamic';

export default async function SignupLayout({ children }: { children: React.ReactNode }) {
  await redirectIfSignedIn();
  return children;
}
