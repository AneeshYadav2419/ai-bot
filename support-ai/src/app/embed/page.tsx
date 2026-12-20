import { redirect } from "next/navigation";
import EmbedClient from "@/components/EmbedClient";
import { getAppBaseUrl, getSession } from "@/lib/getSession";

export default async function EmbedPage() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/");
  }

  return (
    <EmbedClient
      ownerId={userId}
      email={session?.user?.email}
      appUrl={getAppBaseUrl()}
    />
  );
}
