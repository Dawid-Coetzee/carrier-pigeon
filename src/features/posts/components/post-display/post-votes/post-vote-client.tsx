"use client";

import Arrow from "@/src/components/icons/arrow";
import Button, { buttonVariants } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import { postVoteRequest } from "@/src/lib/vote";
import { VoteType } from "@prisma/client";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { useState } from "react";
import { toast } from "sonner";

interface PostVoteClientProps {
    postId: string;
    initialVotesAmount: number;
    initialVote?: VoteType | undefined;
}

export default function PostVoteClient({
    postId,
    initialVotesAmount,
    initialVote,
}: PostVoteClientProps) {
    const [votesAmount, setVotesAmount] = useState<number>(initialVotesAmount);
    const [currentVote, setCurrentVote] = useState(initialVote);

    const {mutate: vote, isPending} = useMutation({
        mutationFn: async (voteType: VoteType) => {
            const payload: postVoteRequest = {
                postId,
                voteType,
            }

            await axios.patch("/api/carrier/post/vote", payload)
        },
        onMutate: (voteType) => {
            const previous = { votesAmount, currentVote };
            const nextVote = currentVote === voteType ? undefined : voteType;
            const score = (vote?: VoteType) => vote === "UP" ? 1 : vote === "DOWN" ? -1 : 0;

            setCurrentVote(nextVote);
            setVotesAmount(votesAmount + score(nextVote) - score(currentVote));

            return previous;
        },
        onError: (error, _voteType, previous) => {
            if (previous) {
                setVotesAmount(previous.votesAmount);
                setCurrentVote(previous.currentVote);
            }

            if (error instanceof AxiosError) {
                if (error.response?.status === 401) {
                    return toast.error("You need to login to vote for a post")
                }
            }

            return toast.error("Something went wrong", { description: "Your vote was not registered, please try again later."})
        },
        
        
    })

    return (
        <div className={cn(buttonVariants({variant: "primary"}),"flex items-center gap-1 font-bold min-h-6 p-2")}>
            <Button
                onClick={() => vote("UP")}
                isIcon
                variant={"plain"}
                size={"sm"}
                aria-label="upvote"
                disabled={isPending}
            >
                <Arrow className={cn("-rotate-90", currentVote === "UP" && "text-destructive")}/>
            </Button>
            <p>{votesAmount}</p>
            <Button
                onClick={() => vote("DOWN")}
                isIcon
                variant={"plain"}
                size={"sm"}
                aria-label="downvote"
                disabled={isPending}
            >
                <Arrow className={cn("rotate-90", currentVote === "DOWN" && "text-destructive")}/>
            </Button>
        </div>
    );
}
