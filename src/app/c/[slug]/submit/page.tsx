import { PageLoading } from "@/src/components/ui/page-loading";
import CreatePost from "@/src/features/posts/components/post-creation/create-post-page";
import { db } from "@/src/lib/db";
import { notFound } from "next/navigation";
import { Suspense } from "react";

interface Props {
    params: Promise<{ slug: string }>;
}

export default function Page({ params }: Props) {
    return (
        <Suspense fallback={PageLoading()}>
            <SubmitPage params={params} />
        </Suspense>
    );
}

async function SubmitPage({ params }: Props) {
    const { slug } = await params;

    const community = await db.carrier.findUnique({
        where: { name: slug },
        select: { id: true, name: true, avatar: true },
    });

    if (!community) notFound();

    return (
        <Suspense fallback={PageLoading()}>
            <CreatePost initialCommunity={community} />
        </Suspense>
    );
}