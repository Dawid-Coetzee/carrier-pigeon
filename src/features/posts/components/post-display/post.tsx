import PostHeader from "./post-header";
import PostContentPreview from "./post-content-preview";
import { OutputData } from "@editorjs/editorjs";
import { PostAttachmentWithUrl, PostWithAttachmentUrls } from "@/src/types/db";
import PostFooter from "./post-footer";
import Link from "next/link";
import { VoteType } from "@prisma/client";

interface PostProps {
    postAge: Date;
    carrierAvatar: string | Blob | undefined;
    carrierName: string;
    carrierId: string;
    isCreator: boolean;
    posterName: string | null;
    posterAvatar: string | Blob | undefined;
    isOnCarrierPage: boolean;
    postTitle: string;
    postBody: OutputData
    postAttachments: PostAttachmentWithUrl[];
    postId: string;
    comments: PostWithAttachmentUrls["comments"];
    voteAmount: number;
    currentVote?: VoteType | undefined;
}

export default function Post({
    carrierName, 
    isCreator, 
    postAge, 
    carrierAvatar, 
    posterName,
    posterAvatar,
    carrierId, 
    isOnCarrierPage,
    postTitle,
    postBody,
    postAttachments,
    postId,
    comments,
    voteAmount,
    currentVote
}: PostProps) {
    

    return (
        <article className="relative flex flex-col gap-2 rounded-md border-2 p-4 bg-post-background hover:bg-input-hover hover:cursor-pointer">
            <PostHeader 
                carrierName={carrierName} 
                isCreator={isCreator} 
                postAge={postAge} 
                carrierAvatar={carrierAvatar}
                carrierId={carrierId}
                posterName={posterName} 
                isOnCarrierPage={isOnCarrierPage}
                posterAvatar={posterAvatar}
            />
            <PostContentPreview 
                postTitle={postTitle}
                postBody={postBody}
                postAttachments={postAttachments}
            />
            <PostFooter
                carrierName={carrierName}
                postId={postId}
                commentLength={comments.length}
                voteAmount={voteAmount}
                currentVote={currentVote}
            />
            <Link
                href={`/c/${encodeURIComponent(carrierName)}/post/${postId}`}
                aria-label={`Read post: ${postTitle}`}
                className="absolute inset-0 z-10 rounded-md"
            />
        </article>
    );
}
