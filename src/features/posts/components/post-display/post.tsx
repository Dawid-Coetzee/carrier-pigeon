import PostHeader from "./post-header";
import PostContent from "./post-content";
import { OutputData } from "@editorjs/editorjs";
import { PostAttachmentWithUrl } from "@/src/types/db";
import PostFooter from "./post-footer";

interface PostProps {
    postAge: Date;
    carrierAvatar: string | Blob | undefined;
    carrierName: string;
    carrierId: string;
    isCreator: boolean;
    posterName: string | null;
    posterAvatar: string | Blob | undefined;
    isOnCarrierPage: boolean;
    postTitle: string;
    postBody: OutputData
    postAttachments: PostAttachmentWithUrl[];
    postId: string;
}

export default function Post({
    carrierName, 
    isCreator, 
    postAge, 
    carrierAvatar, 
    posterName,
    posterAvatar,
    carrierId, 
    isOnCarrierPage,
    postTitle,
    postBody,
    postAttachments,
    postId
}: PostProps) {
    

    return (
        <div className="flex flex-col rounded-md border-2 p-4 bg-post-background hover:bg-input-hover hover:cursor-pointer gap-2">
            <a href={`/c/${carrierName}/post/${postId}`}>
                <PostHeader 
                    carrierName={carrierName} 
                    isCreator={isCreator} 
                    postAge={postAge} 
                    carrierAvatar={carrierAvatar}
                    carrierId={carrierId}
                    posterName={posterName} 
                    isOnCarrierPage={isOnCarrierPage}
                    posterAvatar={posterAvatar}
                />
                <PostContent 
                    postTitle={postTitle}
                    postBody={postBody}
                    postAttachments={postAttachments}
                />
                <PostFooter

                />
            </a>
        </div>
    );
}
