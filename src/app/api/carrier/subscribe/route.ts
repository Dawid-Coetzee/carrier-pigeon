import { CarrierSubscriptionValidator } from "@/src/config";
import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import z from "zod";
import { Prisma } from "@prisma/client";

export async function POST(req: Request) {
    try {
        const session = await getAuthSession();

        if (!session?.user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { carrierId } = CarrierSubscriptionValidator.parse(body);

        const membership = await db.subscription.findUnique({
            where: {
                userId_carrierId: {
                    carrierId,
                    userId: session.user.id,
                },
            }
        })

        if (membership) {
            return Response.json(
                { error: "You are already a member of this carrier." },
                { status: 409 },
            );
        }

        await db.subscription.create({
            data: {
                carrierId,
                userId: session.user.id,
            },
        })

        return new Response(carrierId);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return Response.json({error: "Invalid request data passed"}, { status: 400 });
        }

        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            return Response.json(
                { error: "You are already a member of this carrier." },
                { status: 409 },
            );
        }
        
        console.error("Could not join carrier:", error);
        
        return Response.json(
            { error: "Could not join carrier" },
            { status: 500 },
        );
    }
}