import { PageLoading } from "@/src/components/ui/page-loading";
import CreatePost from "@/src/features/posts/components/post-creation/create-post-page";
import { Suspense } from "react";


export default function Page() {
    return (
        <Suspense fallback={PageLoading()}>
            <CreatePost />
        </Suspense>
    );
}