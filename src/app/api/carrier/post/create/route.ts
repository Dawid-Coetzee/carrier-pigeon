import { getAuthSession } from "@/src/lib/auth";
import { db } from "@/src/lib/db";
import z from "zod";
import { Prisma } from "@prisma/client";
import { createPostRequestSchema } from "@/src/features/posts/schema";
import { supabaseAdmin } from "@/src/lib/supabase-admin";

const bucket = "post-attachments";

export async function POST(req: Request) {
    const uploadedPaths: string[] = [];

    try {
        const session = await getAuthSession();

        if (!session?.user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const formData = await req.formData();

        const carrierIdValue = formData.get("carrierId");
        const titleValue = formData.get("title");
        const bodyValue = formData.get("body");

        if (
            typeof carrierIdValue !== "string" ||
            typeof titleValue !== "string" ||
            typeof bodyValue !== "string"
        ) {
            return Response.json({ error: "Missing post fields" }, { status: 400 })
        }

        let parsedBody: unknown;

        try {
            parsedBody = JSON.parse(bodyValue);
        } catch {
            return Response.json({ error: "Invalid post body JSON" }, { status: 400 })
        }

        const entries = formData.getAll("attachments");
        if (!entries.every((entry) => entry instanceof File)) {
            return Response.json({ error: "Invalid attachment" }, { status: 400 } )
        }
        
        const result = createPostRequestSchema.safeParse({
            carrierId: carrierIdValue,
            title: titleValue,
            body: parsedBody,
            attachments: entries,
        })

        if (!result.success) {
            return Response.json({ error: "Invalid post data" }, { status: 400 });
        }

        const { carrierId, title, body, attachments = [] } = result.data;

        const carrier = await db.carrier.findUnique({
            where: { id: carrierId },
            select: { id: true },
        });

        if (!carrier) {
            return Response.json({ error: "Carrier not found" }, { status: 404 });
        }

        const membership = await db.subscription.findUnique({
            where: {
                userId_carrierId: {
                    carrierId,
                    userId: session.user.id,
                },
            }
        })

        if (!membership) {
            return Response.json(
                { error: "You need to be a member of this carrier to post." },
                { status: 400 },
            );
        }

        const hasVideo = attachments.some((file) => file.type.startsWith("video/"));
        if (hasVideo && attachments.length !== 1) {
            return Response.json(
                { error: "Attach one video by itself, or up to four images." },
                { status: 400 },
            );
        }

        const uploadedAttachments: Array<{
            storagePath: string;
            originalName: string;
            contentType: string;
            size: number;
            position: number;
        }> = [];

        for (const [position, file] of attachments.entries()) {
            const path = `posts/${carrierId}/${crypto.randomUUID()}`;

            const { data, error } = await supabaseAdmin.storage
            .from(bucket)
            .upload(path, file, {
                contentType: file.type,
                upsert: true,
            });

            if (error) {
                throw error;
            }

            uploadedPaths.push(data.path);
            uploadedAttachments.push({
                storagePath: data.path,
                originalName: file.name,
                contentType: file.type,
                size: file.size,
                position,
            })
        }

        const post = await db.post.create({
            data: {
                title,
                body,
                carrier: { connect: { id: carrierId } },
                author: { connect: { id: session.user?.id } },
                attachments: {
                    create: uploadedAttachments,
                },
            },
        });

        return Response.json({ id: post.id }, { status: 201 });
    } catch (error) {
        if (uploadedPaths.length > 0) {
            const { error: cleanupError } = await supabaseAdmin.storage
                .from(bucket)
                .remove(uploadedPaths);

            if (cleanupError) {
                console.error(
                    "Could not clean up uploaded post attachments:",
                    cleanupError,
                );
            }
        }

        console.error("Could not create post:", error);

        return Response.json(
            { error: "Could not create post" },
            { status: 500 },
        );
    }
}