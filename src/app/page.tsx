import CustomFeed from "../components/ui/custom-feed";
import GeneralFeed from "../components/ui/general-feed";
import { getAuthSession } from "../lib/auth";

export default async function HomePage() {
  const session = await getAuthSession();

  return (
    <GeneralFeed />
  );
}
