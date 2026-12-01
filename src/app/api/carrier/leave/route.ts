import { CarrierSubscriptionValidator } from "@/src/config";
import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import z from "zod";

export async function POST(req: Request) {
    try {
        const session = await getAuthSession();

        if (!session?.user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { carrierId } = CarrierSubscriptionValidator.parse(body);


        const carrier = await db.carrier.findUnique({
            where: { id: carrierId },
            select: { creatorId: true },
        })

        if (carrier?.creatorId === session.user.id) {
            return new Response("You can't leave your own carrier.", { status: 403 });
        }

        const result = await db.subscription.deleteMany({
            where: {userId: session.user.id, carrierId}
        });

        if (result.count === 0) {
            return new Response("You are not a member of this carrier.", { status: 400 })
        }

        return new Response(carrierId);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return Response.json({error: "Invalid request data passed"}, { status: 400 });
        }
        
        console.error("Could not leave carrier:", error);
        
        return Response.json(
            { error: "Could not leave carrier" },
            { status: 500 },
        );
    }
}