"use client";

import { formatTimeToNow } from "@/src/lib/utils";
import DefaultCommunityAvatar from "../icons/default-community-avatar";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import { useRef, useState } from "react";
import { VoteType } from "@prisma/client";
import CommentVotes from "./comment-votes";
import Button from "./button";
import CommentsIcon from "../icons/comments";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import CreateComment from "./create-comment";

interface PostCommentProps {
    commentId: string;
    authorName: string | null;
    authorImage: string | undefined;
    commentCreatedAt: Date;
    commentText: string;
    votesAmount: number;
    currentVote?: VoteType;
    postId: string;
    canReply?: boolean;
}

export default function PostComment({
    authorName,
    authorImage,
    commentCreatedAt,
    commentText,
    currentVote,
    votesAmount,
    commentId,
    postId,
    canReply = true
}: PostCommentProps) {
    const commentRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const { data: session } = useSession();
    const [isReplying, setIsReplying] = useState<boolean>(false);

    return (
        <div className="flex flex-col gap-2 w-full max-w-287">
            <div ref={commentRef} className="max-w-287 md:mt-6 flex flex-col w-full p-4 border-2 rounded-md bg-primary-button-normal">
                {/* Comment Header */}
                <div className="flex justify-between items-center flex-wrap gap-2 text-xs font-bold md:text-sm">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <Avatar className="size-8 shrink-0">
                            <AvatarImage src={authorImage as string | Blob | undefined} alt={`c/${authorName}'s Avatar`} />
                            <AvatarFallback>
                                <DefaultCommunityAvatar className="size-5" />
                            </AvatarFallback>
                        </Avatar>    
                        <span className="min-w-0 truncate">p/{authorName}</span>
                        <span className="shrink-0">•</span>
                        <span className="shrink-0 whitespace-nowrap">{formatTimeToNow(commentCreatedAt)}</span>
                    </div>
                </div>

                {/* Comment Content */}
                <p className="text-md mt-2 ml-6">{commentText}</p>

                {/* Comment Footer */}
                <div className="flex gap-2 items-end ml-6">
                    <CommentVotes 
                        commentId={commentId}
                        votesAmount={votesAmount}
                        currentVote={currentVote}
                    />

                    {canReply && (<Button
                        type="button"
                        variant="primary"
                        size={"sm"}
                        className="min-h-6 p-2 max-h-8 max-w-22 font-bold flex justify-between items-center"
                        onClick={() => {
                            if (!session) return router.push("/sign-in");
                            setIsReplying(true);    
                        }}
                    >
                        <CommentsIcon className="size-4"/>
                        <p>Reply</p>
                    </Button>)}
                </div>
            </div>
            {isReplying && (
                <div className="flex items-center justify-start gap-2 w-full">
                    <Button
                        variant={"destructive"}
                        size="md"
                        className="text-sm"
                        onClick={() => setIsReplying(false)}
                    >
                        Cancel
                    </Button>
                    <div className="w-full">
                        <CreateComment 
                            postId={postId} 
                            replyToId={commentId} 
                            onSubmitted={() => setIsReplying(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
