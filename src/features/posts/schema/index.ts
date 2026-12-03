import z from "zod";

const MAX_ATTACHMENT_SIZE = 6 * 1024 * 1024;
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
    data: z.record(z.string(), z.json()),
});

export const editorBodySchema = z.object({
    time: z.number().optional(),
    blocks: z.array(editorBlockSchema),
    version: z.string().optional(),
})

export type EditorBody = z.infer<typeof editorBodySchema>;

export const postFormSchema = z.object({
    title: z.string(),
    body: editorBodySchema,
    attachments: z.array(attachmentSchema).max(4).optional(),
});

export const createPostRequestSchema = postFormSchema.extend({
    carrierId: z.string().min(1),
});