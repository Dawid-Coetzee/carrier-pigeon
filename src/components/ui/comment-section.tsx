import type { Prisma } from "@prisma/client";
import PostComment from "./post-comment";
import CreateComment from "./create-comment";

type CommentWithRelations = Prisma.CommentGetPayload<{
    include: {
        votes: true;
        author: true;
        replies: {
            include: {
                author: true;
                votes: true;
            };
        };
    };
}>;
interface CommentSectionProps {
    comments: CommentWithRelations[];
    userId: string | undefined;
    postId: string;
}

export default function CommentSection({ 
    comments,
    userId,
    postId
}: CommentSectionProps) {
    

    return (
        <div className="max-w-287 md:mt-6 flex flex-col gap-6 mx-auto w-full md:w-11/12 lg:w-10/12 p-4 border-2 rounded-md bg-post-background">
            <CreateComment postId={postId} />

            {/* Comments */}
            <div className="flex flex-col items-start gap-2 mt-4 w-full">
                { comments
                    .filter((comment) => !comment.replyToId)
                    .map((topLevelComment) =>{
                        const topLevelCommentsAmount = topLevelComment.votes.reduce((acc, vote) => {
                            if (vote.type === "UP") return acc + 1;
                            if (vote.type === "DOWN") return acc - 1;
                            return acc;
                        }, 0)

                        const topLevelCommentVote = topLevelComment.votes.find((vote) => vote.userId === userId)

                        return <div key={topLevelComment.id} className="flex flex-col w-full">
                                <PostComment 
                                    commentId={topLevelComment.id}
                                    authorName={topLevelComment.author.username || null}
                                    authorImage={topLevelComment.author.image || undefined}
                                    commentCreatedAt={topLevelComment.createdAt}
                                    commentText={topLevelComment.text}
                                    votesAmount={topLevelCommentsAmount}
                                    currentVote={topLevelCommentVote?.type}
                                    postId={postId}
                                />

                                {/* Replies */}
                                {topLevelComment.replies
                                    .sort((a,b) => b.votes.length - a.votes.length)
                                    .map((reply) => {
                                        const replyCommentAmount = reply.votes.reduce((acc, vote) => {
                                            if (vote.type === "UP") return acc + 1;
                                            if (vote.type === "DOWN") return acc - 1;
                                            return acc;
                                        }, 0)

                                        const replyCommentVote = reply.votes.find((vote) => vote.userId === userId)

                                        return <div 
                                            key={reply.id}
                                            className="ml-4 py-2 pl-4"
                                        >
                                            <PostComment 
                                                commentId={reply.id}
                                                authorName={reply.author.username || null}
                                                authorImage={reply.author.image || undefined}
                                                commentCreatedAt={reply.createdAt}
                                                commentText={reply.text}
                                                votesAmount={replyCommentAmount}
                                                currentVote={replyCommentVote?.type}
                                                postId={postId}
                                                canReply={false}
                                            />
                                        </div>
                                    })
                                }
                        </div>
                    })    
                }
            </div>
        </div>
    );
}
