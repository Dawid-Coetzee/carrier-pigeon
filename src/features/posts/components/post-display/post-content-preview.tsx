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
import Image from "next/image";

interface PostProps {
    postTitle: string;
    postBody: EditorBody;
    postAttachments: PostAttachmentWithUrl[];
}

type EditorBlock = EditorBody["blocks"][number];
type PositionedBlock = {
    block: EditorBlock;
    text: string;
    separator: string;
    start: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stripMarkup(value: string): string {
    return value
        .replace(/<br\s*\/?>gi/, " ")
        .replace(/<\/(p|div|li|h[1-6])\s*>/gi, " ")
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();
}

function getBlockText(block: EditorBlock): string {
    const data = block.data;

    switch (block.type) {
        case "paragraph":
        case "header":
            return typeof data.text === "string" ? stripMarkup(data.text) : "";

        case "code":
            return typeof data.code === "string" ? data.code.trim() : "";

        case "linkTool": 
            return typeof data.link === "string" ? data.link.trim() : "";
        case "embed": 
            return typeof data.source === "string" ? data.source.trim() : "";
        case "list": {
            if (!Array.isArray(data.items)) return "";

            return data.items
                .map((item) => {
                    if (typeof item === "string") return stripMarkup(item);
                    if (isRecord(item) && typeof item.content === "string") return "";
                })
                .filter(Boolean)
                .join(" ");
        }
        case "table": {
            if (!Array.isArray(data.content)) return "";

            return data.content
                .filter(Array.isArray)
                .map((row) => 
                    row
                        .filter((cell): cell is string => typeof cell === "string")
                        .map(stripMarkup)
                        .join(" ")
                )
                .filter(Boolean)
                .join(" ")
        }
        default:
            return "";
    }
}

export default function PostContentPreview({
    postTitle,
    postBody,
    postAttachments,
}: PostProps) {
    const textBlocks = postBody.blocks
        .map((block) => ({block, text: getBlockText(block)}))
        .filter(({ text }) => text.length > 0);
    const { items: positionedBlocks } = textBlocks.reduce<{
        items: PositionedBlock[];
        offset: number;
    }>(
        (result, { block, text }, index) => {
            const separator = index > 0 ? " " : "";
            const start = result.offset + separator.length;

            return {
                items: [...result.items, {block, text, separator, start}],
                offset: start + text.length,
            };
        },
        { items: [], offset: 0 },
    );

    const fullText = textBlocks.map(({text}) => text).join(" ");
    const isTruncated = fullText.length > POST_PREVIEW_TEXT_CUTOFF;

    const previewBlocks = positionedBlocks.map(({ block, text, separator, start }, index) => {
        const visibleLength = Math.max(
            0,
            Math.min(text.length, POST_PREVIEW_TEXT_CUTOFF - start),
        );
        const visibleText = text.slice(0, visibleLength);
        const separatorIsVisible = separator.length > 0 && start - separator.length < POST_PREVIEW_TEXT_CUTOFF

        if (!visibleText && !separatorIsVisible) return null;
        const prefix = separatorIsVisible ? separator : "";

        if ((block.type === "linkTool") && (typeof block.data.link === "string")) {
            return (
                <span key={block.id ?? index}>
                    {prefix}
                    {visibleText && (
                        <a
                            href={block.data.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative z-20 break-all underline text-blue-900 hover:text-destructive visited:text-purple-900"
                        >
                            {visibleText}
                        </a>
                    )}
                </span>    
            );
        }

        if ((block.type === "embed") && (typeof block.data.source === "string")) {
            return (
                <span key={block.id ?? index}>
                    {prefix}
                    {visibleText && (
                        <a
                            href={block.data.source}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative z-20 break-all underline text-blue-900 hover:text-destructive visited:text-purple-900"
                        >
                            {visibleText}
                        </a>
                    )}
                </span>    
            );
        }

        return (
            <span key={block.id ?? index}>
                {prefix}
                {visibleText}
            </span>
        );
    });

    return (
        <div className="flex flex-col justify-between items-start gap-1">
            <h1 className="text-lg/snug md:text-xl/normal font-bold break-all">{postTitle}</h1>
            {previewBlocks && <div className="text-sm md:text-lg break-all">
                    {previewBlocks}
                    {isTruncated && "..."}
                </div>}
            {postAttachments.length > 0 &&
                <Carousel className="relative z-20 w-full">
                    <CarouselContent>
                        {postAttachments.map((file) => (
                            <CarouselItem key={file.id}>
                                    <div className="relative aspect-video overflow-hidden rounded-sm bg-black">
                                        {file.contentType.startsWith("image/") ? (
                                            <Image
                                                src={file.url}
                                                alt={file.originalName}
                                                fill
                                                sizes="90vw"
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
                        <CarouselNext className="right-2 z-10"/>
                    </>}
                </Carousel>}
        </div>
    );
}