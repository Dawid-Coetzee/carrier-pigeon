import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { postVoteValidator } from "@/src/lib/vote";
import z from "zod";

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