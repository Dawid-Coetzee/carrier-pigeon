import z from "zod";

const attachmentSchema = z
    .file({ error: "Invalid value" })
    .mime(
        [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/svg+xml",
            "video/mp4",
            "video/quicktime",
            "video/ogg",
            "video/webm",
        ],
        { error: "Invalid MIME type" },
    );

const editorBlockSchema = z.object({
    id: z.string().optional(),
    type: z.string(),
    data: z.record(z.string(), z.unknown()),
});

const editorBodySchema = z.object({
    time: z.number().optional(),
    blocks: z.array(editorBlockSchema),
    version: z.string().optional(),
})

export const communityPostSchema = z.object({
    title: z.string(),
    body: editorBodySchema,
    attachments: z.array(attachmentSchema).max(4).optional(),
});