import type { EditorBody } from "@/src/features/posts/schema";
import { POST_PREVIEW_TEXT_CUTOFF } from "../../constants";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/src/components/ui/carousel"
import { PostAttachmentWithUrl } from "@/src/types/db";

interface PostProps {
    postTitle: string;
    postBody: EditorBody;
    postAttachments: PostAttachmentWithUrl[];
}

export default function PostContent({
    postTitle,
    postBody,
    postAttachments,
}: PostProps) {
    const text = postBody.blocks
        .filter((block) => block.type === "paragraph")
        .flatMap((block) =>
            typeof block.data.text === "string"
            ? [block.data.text.replace(/<[^>]*>/g, "")]
            : [],
        )
        .join(" ");

    const bodyText = text.length > POST_PREVIEW_TEXT_CUTOFF ? `${text.slice(0, POST_PREVIEW_TEXT_CUTOFF)}...` : text

    return (
        <div className="flex flex-col justify-between items-start">
            <h1 className="text-xl font-bold ">{postTitle}</h1>
            {postAttachments.length > 0 
            ? <Carousel className="w-full">
                    <CarouselContent>
                        {postAttachments.map((file) => (
                            <CarouselItem key={file.id}>
                                    <div className="aspect-video overflow-hidden rounded-sm bg-black">
                                        {file.contentType.startsWith("image/") ? (
                                            <img 
                                                src={file.url}
                                                alt={file.originalName}
                                                className="h-full w-full object-contain"
                                            />
                                        ): (
                                        <video 
                                            src={file.url}
                                            controls
                                            playsInline
                                            className="w-full h-full object-contain"
                                        />
                                        )}
                                    </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    {postAttachments.length > 1 && <>
                    <CarouselPrevious className="left-2 z-10"/>
                    <CarouselNext className="right-2 z-10"/></>}
                </Carousel>
            : <div>{bodyText}</div>}
        </div>
    );
}