import HomeClient from "@/components/HomeClient";
import { getSession } from "@/lib/getSession";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Sign-in was canceled. Please try again when you're ready.",
  missing_code: "Authentication response was incomplete. Please try signing in again.",
  invalid_state: "Your sign-in session expired or could not be verified. Please try again.",
  callback_failed: "We couldn't complete sign-in. Please try again.",
  login_failed: "Sign-in service is temporarily unavailable. Please try again.",
};

interface HomePageProps {
  searchParams: Promise<{ auth_error?: string }>;
}

export default async function Home({ searchParams }: HomePageProps) {
  const [session, params] = await Promise.all([getSession(), searchParams]);
  const authError = params.auth_error
    ? AUTH_ERROR_MESSAGES[params.auth_error] ?? "Unable to sign in. Please try again."
    : undefined;

  return <HomeClient email={session?.user?.email} authError={authError} />;
}
