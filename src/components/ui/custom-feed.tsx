import { INFINITE_SCROLLING_PAGINATION_RESULTS } from "@/src/config";
import PostFeed from "@/src/features/posts/components/post-display/post-feed";
import { db } from "@/src/lib/db";
import { PostWithAttachmentUrls } from "@/src/types/db";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { getAuthSession } from "@/src/lib/auth";
import { CarrierMembershipProvider } from "./carrier-membership-provider";


export default async function CustomFeed() {
    const session = await getAuthSession();
    
    const followedCommunities = await db.subscription.findMany({
        where: {
            userId: session?.user.id,
        },
        include: {
            carrier: true,
        },
    });

    const followedCommunitiesIds = followedCommunities.map(({ carrier }) => carrier.id);
    const followedCommunitiesCategories = followedCommunities.map(({ carrier }) => carrier.category);

    const posts = await db.post.findMany({
        where: {
            carrier: {
                id: {
                    in: followedCommunitiesIds
                },
                category: {
                    in: followedCommunitiesCategories
                },
            }
        },
        orderBy: {
            createdAt: "desc"
        },
        include: {
                    votes: true,
                    author: true,
                    comments: true,
                    carrier: true,
                    attachments: true,
                },
        take: INFINITE_SCROLLING_PAGINATION_RESULTS,
    })

    const initialPosts: PostWithAttachmentUrls[] = posts.map((post) => ({
        ...post,
        attachments: post.attachments.map((attachment) => {
            const { data } = supabaseAdmin.storage
                .from("post-attachments")
                .getPublicUrl(attachment.storagePath);

            return { ...attachment, url: data.publicUrl };
        })
    }))
    
    return <PostFeed initialPosts={initialPosts} />;
}
