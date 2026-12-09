import { describe, expect, it } from "vitest";
import { commentVoteValidator, postVoteValidator } from "./vote";

describe("postVoteValidator", () => {
    it("accepts a post ID and valid vote type", () => {
        expect(postVoteValidator.parse({ postId: "post-1", voteType: "UP" })).toEqual({
            postId: "post-1",
            voteType: "UP",
        });
    });

    it("rejects an invalid vote type", () => {
        expect(postVoteValidator.safeParse({ postId: "post-1", voteType: "SIDEWAYS" }).success).toBe(false);
    });
});

describe("commentVoteValidator", () => {
    it("accepts a comment ID and valid vote type", () => {
        expect(commentVoteValidator.parse({ commentId: "comment-1", voteType: "DOWN" })).toEqual({
            commentId: "comment-1",
            voteType: "DOWN",
        });
    });

    it("rejects a missing comment ID", () => {
        expect(commentVoteValidator.safeParse({ voteType: "UP" }).success).toBe(false);
    });
});
