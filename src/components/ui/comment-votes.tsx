"use client";

import Arrow from "@/src/components/icons/arrow";
import Button, { buttonVariants } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import { commentVoteRequest } from "@/src/lib/vote";
import { VoteType } from "@prisma/client";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface CommentVotesProps {
    commentId: string;
    votesAmount: number;
    currentVote?: VoteType;
    refreshOnSuccess?: boolean;
}

export default function CommentVotes({
    commentId,
    votesAmount,
    currentVote,
    refreshOnSuccess = false,
}: CommentVotesProps) {
    const router = useRouter();

    const [displayVote, setDisplayVote] = useState({
        votesAmount,
        currentVote,
    });

    const {mutate: vote, isPending} = useMutation({
        mutationFn: async (voteType: VoteType) => {
            const payload: commentVoteRequest = {
                commentId,
                voteType,
            }

            await axios.patch("/api/carrier/post/comment/vote", payload)
        },
        onMutate: async (voteType) => {
            const previousDisplay = displayVote;

            const score = (value?: VoteType) =>
                value === "UP" ? 1 : value === "DOWN" ? -1 : 0;

            const nextVote = displayVote.currentVote === voteType
                ? undefined
                : voteType;

            setDisplayVote({
                currentVote: nextVote,
                votesAmount:
                    displayVote.votesAmount +
                    score(nextVote) -
                    score(displayVote.currentVote),
            })

            return { previousDisplay };
        },
        onError: (error, _voteType, context) => {
            if (context) {
                setDisplayVote(context.previousDisplay);
            }

            if (
                error instanceof AxiosError &&
                error.response?.status === 401
            ) {
                toast.error("You need to login to vote for a post")
                return;
            }

            toast.error("Something went wrong", { 
                description: 
                "Your vote was not registered, please try again later.",
            });
        },
        onSuccess: () => {
            if (refreshOnSuccess) router.refresh();
        },
    });

    return (
        <div className={cn(buttonVariants({variant: "primary"}),"mt-4 bg-post-background flex items-center gap-1 font-bold min-h-6 p-2 max-h-8 max-w-18")}>
            <Button
                onClick={() => vote("UP")}
                isIcon
                variant={"plain"}
                size={"sm"}
                aria-label="upvote"
                disabled={isPending}
                className="max-h-7"
            >
                <Arrow className={cn("-rotate-90 size-4", displayVote.currentVote === "UP" && "text-destructive")}/>
            </Button>
            <p className="text-xs">{displayVote.votesAmount}</p>
            <Button
                onClick={() => vote("DOWN")}
                isIcon
                variant={"plain"}
                size={"sm"}
                aria-label="downvote"
                disabled={isPending}
                className="max-h-7"
            >
                <Arrow className={cn("rotate-90 size-4", displayVote.currentVote === "DOWN" && "text-destructive")}/>
            </Button>
        </div>
    );
}
