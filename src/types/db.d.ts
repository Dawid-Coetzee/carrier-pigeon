import { Carrier, Vote, User, Comment, Post, PostAttachment } from "@prisma/client"

export type ExtendedPost = Post & {
    carrier: Carrier
    votes: Vote[],
    author: User,
    comments: Comment[];
    attachments: PostAttachment[];
}

export type PostAttachmentWithUrl = PostAttachment & {
    url: string;
};

export type PostWithAttachmentUrls = Omit<ExtendedPost, "attachments"> & {
    attachments: PostAttachmentWithUrl[];
};