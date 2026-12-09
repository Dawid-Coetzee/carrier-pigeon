import { getAuthSession } from "@/src/lib/auth";
import { CommentValidator } from "@/src/lib/comment";
import { db } from "@/src/lib/db";
import {z} from "zod";

export async function PATCH(request: Request) {
    try {
        const body = await request.json();

        const { postId, text, replyToId } = CommentValidator.parse(body);
        
        const session = await getAuthSession();

        if (!session?.user) {
            return Response.json(
            { error: "Unauthorized" },
            { status: 401 },
            );
        }

        await db.comment.create({
            data: {
                text,
                postId,
                authorId: session.user.id,
                replyToId
            }
        })

        return Response.json(
            {success: "OK"},
            {status: 200} 
        )
    } catch (error) {
        if (error instanceof z.ZodError) {
            return Response.json({error: "Invalid request data passed"}, { status: 400 });
        }
                        
        console.error("Could not create your comment:", error);
                        
        return Response.json(
            { error: "Could not create your comment" },
            { status: 500 },
        );
    }
}
