import { db } from "@/src/lib/db";
import { success } from "zod";

export async function GET(request: Request) {
    const url = new URL(request.url)

    const q = url.searchParams.get("q");

    if (!q) return Response.json({error: "Invalid Query"}, {status: 400});

    const results = await db.carrier.findMany({
        where: {
            name: {
                contains: q,
            },
        },
        include: {
            _count: true,
        }
    })

    return Response.json(results);
}