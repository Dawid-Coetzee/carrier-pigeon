"use client";

import { PostWithAttachmentUrls } from "@/src/types/db";
import { FC, useCallback, useEffect, useState } from "react";
import { useIntersection } from "@mantine/hooks"
import { useInfiniteQuery } from "@tanstack/react-query";
import { INFINITE_SCROLLING_PAGINATION_RESULTS } from "@/src/config";
import axios from "axios";
import { useSession } from "next-auth/react";
import Post from "./post";
import { usePathname } from "next/navigation";
import { editorBodySchema } from "../../schema";
import { POST_FEED_QUERY_KEY } from "../../query-keys";

interface PostFeedProps {
    initialPosts: PostWithAttachmentUrls[];
    carrierName?: string;
}

const PostFeed: FC<PostFeedProps> = ({initialPosts, carrierName}) => {
    const [root, setRoot] = useState<HTMLElement | null>(null);
    const rootRef = useCallback((node: HTMLElement | null) => {
        setRoot(node);
    }, [])
    const { ref, entry } = useIntersection({
        root,
        threshold: 1,
    });

    const {data: session} = useSession();
    const pathName = usePathname();

    const { data, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
        queryKey: [...POST_FEED_QUERY_KEY, carrierName],
        initialPageParam: 1,
        queryFn: async ({ pageParam }) => {
        const query =
            `/api/posts?limit=${INFINITE_SCROLLING_PAGINATION_RESULTS}&page=${pageParam}` +
            (carrierName ? `&carrierName=${encodeURIComponent(carrierName)}` : "");

        const { data } = await axios.get<PostWithAttachmentUrls[]>(query);
        return data;
    },
    getNextPageParam: (_lastPage, pages) => pages.length + 1,
    initialData: {
        pages: [initialPosts],
        pageParams: [1],
    },
    });

    useEffect(() => {
        if (entry?.isIntersecting) {
            fetchNextPage();
        }
    }, [entry, fetchNextPage]);

    const posts = data?.pages.flatMap((page) => page) ?? initialPosts;
    

    return (
        <ul className="flex flex-col col-span-2 space-y-6 list-none">
            {posts.map((post, index) => {
                const isCreator = post.carrier.creatorId === session?.user.id;
                const isOnCarrierPage = pathName === `/c/${encodeURIComponent(post.carrier.name)}`
                const postBody = editorBodySchema.safeParse(post.body);

                if (!postBody.success) {
                    console.error("Invalid post body", post.id, postBody.error);
                    return <li key={post.id}>This post’s content can’t be displayed.</li>;
                    }

                const voteAmount = post.votes.reduce((acc, vote) => {
                    if (vote.type === "UP") return acc + 1;
                    if (vote.type === "DOWN") return acc - 1;
                    return acc;
                }, 0)
                
                const currentVote = post.votes.find((vote) => vote.userId === session?.user.id)?.type ?? undefined;

                if (index === posts.length - 1) {
                    return <li  key={post.id} ref={ref}>
                        <Post 
                            carrierName={post.carrier.name} 
                            isCreator={isCreator} 
                            postAge={post.createdAt} 
                            carrierAvatar={post.carrier.avatar ?? undefined} 
                            carrierId={post.carrier.id}
                            posterName={post.author.username}
                            posterAvatar={post.author.image ?? undefined}
                            isOnCarrierPage={isOnCarrierPage}
                            postTitle={post.title}
                            postBody={postBody.data}
                            postAttachments={post.attachments}
                            postId={post.id}
                            comments={post.comments}
                            voteAmount={voteAmount}
                            currentVote={currentVote}
                        />
                    </li>
                } else {
                    return <li key={post.id}>
                        <Post 
                            carrierName={post.carrier.name} 
                            isCreator={isCreator} 
                            postAge={post.createdAt} 
                            carrierAvatar={post.carrier.avatar ?? undefined} 
                            carrierId={post.carrier.id}
                            posterName={post.author.username}
                            posterAvatar={post.author.image ?? undefined}
                            isOnCarrierPage={isOnCarrierPage}
                            postTitle={post.title}
                            postBody={postBody.data}
                            postAttachments={post.attachments}
                            postId={post.id}
                            comments={post.comments}
                            voteAmount={voteAmount}
                            currentVote={currentVote}
                        />
                    </li>
                }
            })}
        </ul>
    )
}

export default PostFeed;