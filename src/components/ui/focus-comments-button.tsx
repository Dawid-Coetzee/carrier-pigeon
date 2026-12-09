"use client";

import CommentsIcon from "../icons/comments";
import Button from "./button";

export default function FocusCommentsButton({
    commentCount,
}: {
    commentCount: number;
}) {
    function focusCommentInput() {
        const input = document.getElementById("comment-input")

        if (input instanceof HTMLTextAreaElement) {
            input.focus();
            input.scrollIntoView({behavior: "smooth", block: "center"});
        }
    }

    return (
        <Button
            type="button"
            variant="primary"
            className="min-h-6 p-2 font-bold"
            aria-label={`There are ${commentCount} comments, this button allows you to write a comment`}
            onClick={focusCommentInput}
        >
            <CommentsIcon className="size-6"/>
            <p>{commentCount}</p>
        </Button>
    )
}