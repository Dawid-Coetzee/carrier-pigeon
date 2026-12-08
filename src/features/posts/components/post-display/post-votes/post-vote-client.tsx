"use client";

import Arrow from "@/src/components/icons/arrow";
import Button, { buttonVariants } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import { postVoteRequest } from "@/src/lib/vote";
import { usePrevious } from "@mantine/hooks";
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
    const previousVote = usePrevious(currentVote);

    const {mutate: vote} = useMutation({
        mutationFn: async (voteType: VoteType) => {
            const payload: postVoteRequest = {
                postId,
                voteType,
            }

            await axios.patch("/api/carrier/post/vote", payload)
        },
        onError: (error, voteType) => {
            if (voteType === "UP") setVotesAmount((prev) => prev - 1);
            else setVotesAmount((prev) => prev + 1);

            setCurrentVote(previousVote);

            if (error instanceof AxiosError) {
                if (error.response?.status === 401) {
                    return toast.error("You need to login to vote for a post")
                }
            }

            return toast.error("Something went wrong", { description: "Your vote was not registered, please try again later."})
        },
        onMutate: (type: VoteType) => {
            if (currentVote === type) {
                setCurrentVote(undefined)
                if (type === "UP") setVotesAmount((prev) => prev - 1);
                else if (type === "DOWN") setVotesAmount((prev) => prev + 1);
            } else {
                setCurrentVote(type)
                if (type === "UP") setVotesAmount((prev) => prev + (currentVote ? 2 : 1));
                else if (type === "DOWN") setVotesAmount((prev) => prev - (currentVote ? 2 : 1));
            }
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
            >
                <Arrow className={cn("rotate-90", currentVote === "DOWN" && "text-destructive")}/>
            </Button>
        </div>
    );
}
