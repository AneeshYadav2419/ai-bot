import { redirect } from "next/navigation";
import DashboardClient from "@/components/DashboardClient";
import { getSession } from "@/lib/getSession";

export default async function DashboardPage() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/");
  }

  return <DashboardClient ownerId={userId} email={session?.user?.email} />;
}
