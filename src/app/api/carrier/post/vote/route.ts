import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { redis } from "@/src/lib/redis";
import { postVoteValidator } from "@/src/lib/vote";
import { CachedPost } from "@/src/types/redis";
import { Prisma, VoteType } from "@prisma/client";
import z from "zod";

async function recountVotes(postId: string, voteType: VoteType) {
    const CACHE_AFTER_UPVOTES = 1;

    const post = await db.post.findUnique({
        where: {
            id: postId,
        },
        include: {
            author: true,
            votes: true,
        },
    });

    if (!post) {
        return Response.json({ error: "Post not found" }, { status: 404 });
    }

    const votesAmount = post.votes.reduce((acc, vote) => {
        if (vote.type === "UP") return acc + 1;
        if (vote.type === "DOWN") return acc - 1;
        return acc;
    }, 0)

    if (votesAmount >= CACHE_AFTER_UPVOTES) {
        const cachePayload: CachedPost = {
            authorUsername: post.author.username ?? "",
            content: JSON.stringify(post.body),
            id: post.id,
            title: post.title,
            createdAt: post.createdAt,
            currentVote: voteType,
        };

        await redis.hset(`post:${postId}`, cachePayload)
    }

    return Response.json("OK", {status: 200});
}

export async function PATCH(request: Request) {
    try {
        const body = await request.json();

        const {postId, voteType} = postVoteValidator.parse(body)
        const session = await getAuthSession();

        if (!session?.user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const existingVote = await db.vote.findFirst({
            where: {
                userId: session.user.id,
                postId
            }
        })

        if (existingVote) {
            if (existingVote.type === voteType) {
                await db.vote.delete({
                    where: {
                        userId_postId: {
                            postId,
                            userId: session.user.id,
                        },
                    },
                })

                return Response.json("OK", {status: 200});
            } else {
                await db.vote.update({
                    where: {
                        userId_postId: {
                            postId,
                            userId: session.user.id,
                        }
                    },
                    data: {
                        type: voteType,
                    }
                })
            }
        } else {
            await db.vote.create({
                data: {
                    type: voteType,
                    userId: session.user.id,
                    postId,
                },
            })
        }

        recountVotes(postId, voteType);

        return Response.json("OK", {status: 200});

    } catch (error) {
        if (error instanceof z.ZodError) {
            return Response.json({error: "Invalid request data passed"}, { status: 400 });
        }
                
        console.error("Could not register your vote:", error);
                
        return Response.json(
            { error: "Could not register your vote" },
            { status: 500 },
        );
    }
}