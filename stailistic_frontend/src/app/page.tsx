import { getSession } from "@/lib/session";
import Landing from "./_components/Landing";

export default async function Page() {
  const session = await getSession();
  return <Landing userName={session.userId ? (session.name ?? "") : null} />;
}
