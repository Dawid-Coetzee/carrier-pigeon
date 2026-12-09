"use client";

import Arrow from "@/src/components/icons/arrow";
import Button, { buttonVariants } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";
import { postVoteRequest } from "@/src/lib/vote";
import { PostWithAttachmentUrls } from "@/src/types/db";
import { VoteType } from "@prisma/client";
import { InfiniteData, QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { POST_FEED_QUERY_KEY } from "../../../query-keys";
import { useRouter } from "next/navigation";
import { useState } from "react";

type FeedData = InfiniteData<PostWithAttachmentUrls[]>;

type FeedSnapshot = [
    QueryKey,
    FeedData | undefined,
]

interface VoteMutationContext {
    previousFeeds: FeedSnapshot[];
    optimisticallyUpdated: boolean;
}

interface PostVoteClientProps {
    postId: string;
    votesAmount: number;
    currentVote?: VoteType;
    refreshOnSuccess?: boolean;
}

export default function PostVoteClient({
    postId,
    votesAmount,
    currentVote,
    refreshOnSuccess = false,
}: PostVoteClientProps) {
    const queryClient = useQueryClient();
    const router = useRouter();

    const {data: session} = useSession();
    const userId = session?.user.id;

    const [displayVote, setDisplayVote] = useState({
        votesAmount,
        currentVote,
    });

    const {mutate: vote, isPending} = useMutation({
        mutationFn: async (voteType: VoteType) => {
            const payload: postVoteRequest = {
                postId,
                voteType,
            }

            await axios.patch("/api/carrier/post/vote", payload)
        },
        onMutate: async (voteType) => {
            const previousDisplay = displayVote;
            const nextVote = displayVote.currentVote === voteType ? undefined : voteType;

            const score = (value?: VoteType) =>
                value === "UP" ? 1 : value === "DOWN" ? -1 : 0;

            setDisplayVote({
                currentVote: nextVote,
                votesAmount:
                    displayVote.votesAmount +
                        score(nextVote) -
                        score(displayVote.currentVote),
            })

            await queryClient.cancelQueries({
                queryKey: POST_FEED_QUERY_KEY,
            })

            const previousFeeds = queryClient.getQueriesData<FeedData>({
                queryKey: POST_FEED_QUERY_KEY,
            })

            if (!userId) {
                return {
                    previousDisplay,
                    previousFeeds,
                    optimisticallyUpdated: false,
                }
            }

            queryClient.setQueriesData<FeedData>(
                {queryKey: POST_FEED_QUERY_KEY},
                (oldData) => {
                    if (!oldData) return oldData;

                    return {
                        ...oldData,
                        pages: oldData.pages.map((page) =>
                            page.map((post) => {
                                if (post.id !== postId) return post;

                                const otherVotes = post.votes.filter(
                                    (postVote) => postVote.userId !== userId,
                                );

                                if (!nextVote) {
                                    return {
                                        ...post,
                                        votes: otherVotes,
                                    };
                                }

                                return {
                                    ...post,
                                    votes: [
                                        ...otherVotes,
                                        {
                                            userId,
                                            postId,
                                            type: nextVote,
                                        },
                                    ],
                                };
                            }),
                        ),
                    };
                },
            );

            return {
                previousDisplay,
                previousFeeds,
                optimisticallyUpdated: true,
            }
        },
        onError: (error, _voteType, context) => {
            if (context) {
                setDisplayVote(context.previousDisplay);
            }

            if (context?.optimisticallyUpdated) {
                context.previousFeeds.forEach(([queryKey, data]) => {
                    queryClient.setQueryData(queryKey, data);
                });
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
        onSettled: async () => {
            await queryClient.invalidateQueries({
                queryKey: POST_FEED_QUERY_KEY,
            });
        },
        onSuccess: () => {
            if (refreshOnSuccess) {
                router.refresh();
            }
        },
    });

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
                <Arrow className={cn("-rotate-90", displayVote.currentVote === "UP" && "text-destructive")}/>
            </Button>
            <p>{displayVote.votesAmount}</p>
            <Button
                onClick={() => vote("DOWN")}
                isIcon
                variant={"plain"}
                size={"sm"}
                aria-label="downvote"
                disabled={isPending}
            >
                <Arrow className={cn("rotate-90", displayVote.currentVote === "DOWN" && "text-destructive")}/>
            </Button>
        </div>
    );
}
