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

export const communityPostSchema = z.object({
    title: z.string(),
    body: z.string().optional(),
    attachments: z.array(attachmentSchema).max(4).optional(),
});