import { headers } from "next/headers";
import { redirect } from "next/navigation";
import EmbedClient from "@/components/EmbedClient";
import { getAppBaseUrl, getSession } from "@/lib/getSession";

export default async function EmbedPage() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/");
  }

  const headerStore = await headers();
  const host =
    headerStore.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    headerStore.get("host")?.trim();
  const proto =
    headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (host &&
    (host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]"))
      ? "http"
      : "https");
  const requestUrl = host ? `${proto}://${host}` : undefined;

  return (
    <EmbedClient
      ownerId={userId}
      email={session?.user?.email}
      appUrl={getAppBaseUrl(requestUrl)}
    />
  );
}
