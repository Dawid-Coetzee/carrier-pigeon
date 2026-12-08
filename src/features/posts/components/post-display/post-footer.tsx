import CommentsIcon from "@/src/components/icons/comments";
import { buttonVariants } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import Link from "next/link";
import PostVoteClient from "./post-votes/post-vote-client";
import { VoteType } from "@prisma/client";

interface PostProps {
    carrierName: string;
    postId: string;
    commentLength: number;
    voteAmount: number;
    currentVote?: VoteType | undefined;
}

export default function PostFooter({
    carrierName,
    postId,
    commentLength,
    voteAmount,
    currentVote,
}: PostProps) {
    return (
        <div className="relative z-20 flex justify-start items-center gap-2">
            <PostVoteClient 
                postId={postId} 
                votesAmount={voteAmount} 
                currentVote={currentVote}
            />
            <Link href={`/c/${carrierName}/post/${postId}`} className={cn(buttonVariants({variant: "primary"}), "min-h-6 p-2 font-bold")}>
                <CommentsIcon className="size-6"/>
                <p>{commentLength}</p>
            </Link>
        </div>
    ); 
}