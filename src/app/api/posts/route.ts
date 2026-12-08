import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import z from "zod";

export async function GET(request: Request) {
    const url = new URL(request.url);

    const session = await getAuthSession();

    let followedCommunitiesCategories: string[] = [];
    let followedCommunitiesIds: string[] = [];

    if (session) {
        const followedCommunities = await db.subscription.findMany({
            where: {
                userId: session.user.id,
            },
            include: {
                carrier: true,
            },
        })

        followedCommunitiesCategories = followedCommunities.map(({ carrier }) => carrier.category);
        followedCommunitiesIds = followedCommunities.map(({ carrier }) => carrier.id);
    }

    try {
        const {limit, page, carrierName} = z.object({
            limit: z.string(),
            page: z.string(),
            carrierName: z.string().nullish().optional(),
        }).parse({
            carrierName: url.searchParams.get("carrierName"),
            limit: url.searchParams.get("limit"),
            page: url.searchParams.get("page"),
        });

        let whereClause = {};

        if (carrierName) {
            whereClause = {
                carrier: {
                    name: carrierName,
                },
            }
        } else if (session) {
            whereClause = {
                carrier: {
                    id: {
                        in: followedCommunitiesIds
                    },
                    category: {
                        in: followedCommunitiesCategories
                    },
                },
            }
        }

        const posts = await db.post.findMany({
            take: parseInt(limit),
            skip: (parseInt(page) - 1) * parseInt(limit),
            orderBy: {
                createdAt: "desc"
            },
            include: {
                carrier: true,
                votes: true,
                author: true,
                comments: true,
                attachments: true,
            },
            where: whereClause,
        })

        const postsWithUrls = posts.map((post) => ({
            ...post,
            attachments: post.attachments.map((attachment) => {
                const { data } = supabaseAdmin.storage
                    .from("post-attachments")
                    .getPublicUrl(attachment.storagePath);

                return { ...attachment, url: data.publicUrl };
            }),
        }));

        return Response.json(postsWithUrls, {status: 200})
    } catch (error) {
        if (error instanceof z.ZodError) {
            return Response.json({error: "Invalid request data passed"}, { status: 400 });
        }
                
        console.error("Could not fetch more posts:", error);
                
        return Response.json(
            { error: "Could not fetch more posts" },
            { status: 500 },
        );
    }
}