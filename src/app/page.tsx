import { Suspense } from "react";
import CustomFeed from "../components/ui/custom-feed";
import GeneralFeed from "../components/ui/general-feed";
import { getAuthSession } from "../lib/auth";
import { PageLoading } from "../components/ui/page-loading";

export default function HomePage() {
  return (
    <Suspense fallback={PageLoading()}>
      <HomePageContent />
    </Suspense>
  );
}

async function HomePageContent() {
  const session = await getAuthSession();

  return (
      <div className="max-w-257 md:mt-6 flex flex-col-reverse gap-6 md:grid md:grid-cols-[minmax(66.667%,75%)_minmax(0,1fr)] mx-auto w-full md:w-11/12 lg:w-10/12 ">
        {session ? <CustomFeed /> : <GeneralFeed />}
      </div>
    
  );
}
