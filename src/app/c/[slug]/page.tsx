import { INFINITE_SCROLLING_PAGINATION_RESULTS } from "@/src/config";
import CommunityPageAbout from "@/src/features/communities/components/community-page/community-page-about";
import CommunityPageHeader from "@/src/features/communities/components/community-page/community-page-header";
import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CarrierMembershipProvider } from "@/src/components/ui/carrier-membership-provider";
import { PageLoading } from "@/src/components/ui/page-loading";
import PostCreatedToast from "@/src/features/posts/components/post-creation/post-created-toast";
import PostFeed from "@/src/features/posts/components/post-display/post-feed";
import { supabaseAdmin } from "@/src/lib/supabase-admin";


interface Props {
    params: Promise<{
        slug: string,
    }>
}

export default function Page({params}: Props) {
    return (
        <Suspense fallback={PageLoading()}>
            <CarrierPageContent params={params} />
        </Suspense>
    );
}

async function CarrierPageContent({params}: Props) {
    const [ { slug }, session ] = await Promise.all([
        params,
        getAuthSession()
    ]);

    const carrier = await db.carrier.findUnique({
        where: { name: slug },
        include: {
            posts: {
                include: {
                    author: true,
                    votes: true,
                    comments: true,
                    carrier: true,
                    attachments: true,
                },
                orderBy: { createdAt: "desc" },
                take: INFINITE_SCROLLING_PAGINATION_RESULTS
            }
        }
    });

    if (!carrier) return notFound();

    const [ subscription, memberCount ] = await Promise.all([
        session?.user 
            ? db.subscription.findUnique({
                where: {
                    userId_carrierId: {
                        userId: session.user.id,
                        carrierId: carrier.id,
                    },
                },
                select: { userId: true }
            })
            : Promise.resolve(null),

        db.subscription.count({
            where: { carrierId: carrier.id },
        }),
    ])

    const isLoggedIn = !!session;
    const isMember = !!subscription;
    const isCreator = carrier?.creatorId === session?.user.id;
    const createdAt = carrier.createdAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
})

    const postsWithUrls = carrier.posts.map((post) => ({
        ...post,
        attachments: post.attachments.map((attachment) => {
            const { data } = supabaseAdmin.storage
                .from("post-attachments")
                .getPublicUrl(attachment.storagePath)

            return { ...attachment, url: data.publicUrl }
        })
    }))

    return (
        <CarrierMembershipProvider
            key={carrier.id}
            initialIsMember={isMember}
            initialMemberCount={memberCount}
        >
            <PostCreatedToast />
            <CommunityPageHeader 
                name={carrier.name} 
                banner={carrier.banner || undefined} 
                avatar={carrier.avatar || undefined} carrierId={carrier.id} 
                session={isLoggedIn} 
                isCreator={isCreator}
            />
            <div 
                className="max-w-257 md:mt-6 flex flex-col-reverse gap-6 md:grid md:grid-cols-[minmax(66.667%,75%)_minmax(0,1fr)] mx-auto w-full md:w-11/12 lg:w-10/12 ">
                <main >
                    <PostFeed initialPosts={postsWithUrls} carrierName={carrier.name}/>
                </main>
                    
                <aside>
                    <CommunityPageAbout 
                        name={carrier.name} 
                        description={carrier.description} 
                        created={createdAt} 
                        category={carrier.category} 
                    />
                </aside>
            </div>
        </CarrierMembershipProvider>
    );
}
