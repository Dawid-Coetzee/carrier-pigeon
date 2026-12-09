"use client";

import { useState } from "react";
import Arrow from "../icons/arrow";
import Button from "./button";
import { Textarea } from "./textarea";
import { useMutation } from "@tanstack/react-query";
import { CommentRequest } from "@/src/lib/comment";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Props = {
    postId: string;
    replyToId?: string;
    onSubmitted?: () => void;
}

export default function CreateComment({
    postId,
    replyToId,
    onSubmitted,
}: Props) {
    const [input, setInput] = useState<string>("");
    const router = useRouter();

    const {mutate: comment, isPending} = useMutation({
        mutationFn: async ({ 
            postId,
            text,
            replyToId
        }: CommentRequest) => {
            const payload: CommentRequest = {
                postId,
                text,
                replyToId,  
            }

            const { data } = await axios.patch(`/api/carrier/post/comment`, payload);
            return data
        },
        onError: (error) => {
            if (error instanceof AxiosError &&
                error.response?.status === 401
            ) {
                toast.error(
                    "Login required", {
                    description: "You need to login to create a comment."
                })
                return;
            }

            toast.error("There was an error.", {
                description: "Could not create comment."
            })
        },
        onSuccess: () => {
            setInput("")
            onSubmitted?.();
            router.refresh();
        }
    })

    return (
        <div className="relative">
            <Textarea 
                id="comment-input"
                placeholder="Join the conversation"
                className="bg-input-hover"
                value={input}
                onChange={(e) => setInput(e.target.value)}
            />
            <Button
                isIcon
                aria-label="Submit comment"
                variant="plain"
                className="absolute right-2 top-2"
                isLoading={isPending}
                disabled={input.length === 0}
                onClick={() => {
                    comment(({postId, text:input, replyToId}))
                }}
            >
                {!isPending && <Arrow />}
            </Button>
        </div>
    );
}
