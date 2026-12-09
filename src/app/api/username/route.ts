import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import { UsernameValidator } from "@/src/lib/username";
import z from "zod";

export async function PATCH(request: Request) {
    try {
        const session = await getAuthSession();

        if (!session?.user) return Response.json({error: "Unauthorized"}, {status: 401});

        const body = await request.json();

        const { name } = UsernameValidator.parse(body);

        const username = await db.user.findFirst({
            where: {
                username: name,
            }
        })

        if (username) return Response.json({error: "Username already taken"}, {status: 409});

        await db.user.update({
            where: {
                id: session.user.id
            },
            data: {
                username: name
            }
        })

        return Response.json({success: "OK"}, {status: 200});
    } catch (error) {
        if (error instanceof z.ZodError) {
            return Response.json({error: "Invalid request data passed"}, { status: 400 });
        }
                
        console.error("Could not update username:", error);
                
        return Response.json(
            {error: "Could not update username, please try again later." },
            { status: 500 },
        );
    }
}