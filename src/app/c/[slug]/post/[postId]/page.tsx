import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/src/components/ui/carousel"
import { db } from "@/src/lib/db";
import { supabaseAdmin } from "@/src/lib/supabase-admin";
import { notFound } from "next/navigation";
import Image from "next/image";
import { JSX, ReactNode, Suspense } from "react";
import { PageLoading } from "@/src/components/ui/page-loading";
import { Avatar, AvatarFallback, AvatarImage } from "@/src/components/ui/avatar";
import DefaultCommunityAvatar from "@/src/components/icons/default-community-avatar";
import Link from "next/link";
import { cn, formatTimeToNow } from "@/src/lib/utils";
import { EditorBody, editorBodySchema } from "@/src/features/posts/schema";
import PostVoteClient from "@/src/features/posts/components/post-display/post-votes/post-vote-client";
import CommentsIcon from "@/src/components/icons/comments";
import { getAuthSession } from "@/src/lib/auth";
import { buttonVariants } from "@/src/components/ui/button";
import CommentSection from "@/src/components/ui/comment-section";
import FocusCommentsButton from "@/src/components/ui/focus-comments-button";

interface PostProps {
    params: Promise<{
        slug: string;
        postId: string;
    }>;
}

export default function Page({params}: PostProps) {
    return (
        <Suspense fallback={PageLoading()}>
            <PageContents params={params}/>
        </Suspense>
    )
}

async function PageContents({params}: PostProps) {
    const { slug, postId } = await params;

    const post = await db.post.findFirst({
        where: {
            id: postId,
            carrier: {
                name: slug,
            },
        },
        include: {
            attachments: true,
            comments: {
                include: {
                    votes: true,
                    author: true,
                    replies: {
                        include: {
                            author: true,
                            votes: true,
                        }
                    }
                }
            },
            votes: true,
            carrier: true,
            author: true,
        }
    })

    if (!post) {
        notFound();
    }

    const postAttachments = post.attachments.map((file) => {
        const { data } = supabaseAdmin.storage
            .from("post-attachments")
            .getPublicUrl(file.storagePath);

        return {
            ...file,
            url: data.publicUrl,
        };
    });

    const parsedBody = editorBodySchema.safeParse(post.body);

    const voteAmount = post.votes.reduce((acc, vote) => {
        if (vote.type === "UP") return acc + 1;
        if (vote.type === "DOWN") return acc - 1;
        return acc;
    }, 0)

    const session = await getAuthSession();
                
    const currentVote = post.votes.find((vote) => vote.userId === session?.user.id)?.type ?? undefined;

    return (
        <div className="flex flex-col justify-center items-center w-screen gap-2">
            <div className="max-w-287 md:mt-6 flex flex-col gap-4 mx-auto w-full md:w-11/12 lg:w-10/12 p-4 border-2 rounded-md bg-post-background">
                {/* Post Header */}
                <div className="flex justify-between items-center flex-wrap gap-2 text-xs font-bold md:text-sm">
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                            <Avatar className="size-8 shrink-0">
                                <AvatarImage src={post.carrier.avatar as string | Blob | undefined} alt={`c/${post.carrier.name}'s Avatar`} />
                                <AvatarFallback>
                                    <DefaultCommunityAvatar className="size-5" />
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col justify-start">
                                <Link
                                    className="relative hover:text-destructive min-w-0 truncate"
                                    href={`/c/${encodeURIComponent(post.carrier.name)}`}
                                >
                                    c/{post.carrier.name}
                                </Link>
                                
                                <span className="min-w-0 truncate text-xs text-text2">p/{post.author.name}</span>
                            </div>
                        <span className="shrink-0">•</span>
                        <span className="shrink-0 whitespace-nowrap">{formatTimeToNow(post.createdAt)}</span>
                    </div>
                </div>

                {/* Post Content */}
                <div className="flex flex-col justify-between items-start gap-3">
                    <h1 className="text-xl md:text-3xl font-bold break-all">{post.title}</h1>
                    {postAttachments.length > 0 &&
                        <Carousel className="relative w-full">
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
                        <div className="flex flex-col gap-3 w-full max-w-287 ">
                                {parsedBody.success ? (
                                    parsedBody.data.blocks.map((block, index) => {
                                        const text = getBlockText(block, index);

                                        if (!text) return null;

                                        return (
                                            <div key={block.id ?? index} className="text-lg whitespace-pre-wrap w-full">
                                                {text}
                                            </div>
                                        );
                                    })
                                ): (
                                    <p>Alas, the body of this humble post doth refuse to be displayed.</p>
                                )}
                        </div>
                </div>

                {/* Post Footer */}
                <div className="relative flex justify-start items-center gap-2">
                    <PostVoteClient 
                        postId={postId} 
                        votesAmount={voteAmount} 
                        currentVote={currentVote}
                        refreshOnSuccess
                    />
                    <FocusCommentsButton commentCount={post.comments.length} />
                </div>
            </div>

            {/* Post Comments */}
            <CommentSection comments={post.comments} userId={session?.user.id} postId={postId}/>
        </div>
    );
}

type EditorBlock = EditorBody["blocks"][number];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getText(value: unknown): string | undefined {
    return typeof value === "string" ? value : undefined;
}

function safeWebUrl(value: unknown): URL | undefined {
    const text = getText(value);
    if (!text) return undefined;

    try {
        const url = new URL(text);
        if (url.protocol !== "https:" && url.protocol !== "http:") {
            return undefined;
        }

        return url;
    } catch {
        return undefined;
    }
}

function getBlockText(block: EditorBlock, index: number): ReactNode {
    const data = block.data;
    const key = block.id ?? `${block.type}-${index}`;

    switch (block.type) {
        case "paragraph": {
            const text = getText(data.text);
            if (!text) return null;

            return (
                <p key={key} className="whitespace-pre-wrap">
                    {text}
                </p>
            );
        }
        case "header": {
            const text = getText(data.text);
            if (!text) return null;

            const rawLevel = data.level;
            const level =
                typeof rawLevel === "number" && rawLevel >= 1 && rawLevel <= 6
                    ? rawLevel
                    : 2;

            const Heading = `h${level}` as keyof JSX.IntrinsicElements;

            return (
                <Heading key={key} className="font-bold">
                    {text}
                </Heading>
            );
        }

        case "code": {
            const code = getText(data.code);
            if (!code) return null;

            return (
                <pre key={key} className="w-full overflow-x-auto">
                    <code>{code}</code>
                </pre>
            );
        }
            
        
        case "linkTool": {
            const url = safeWebUrl(data.link);
            const meta = isRecord(data.meta) ? data.meta : undefined;
            const label =
                getText(meta?.title) ?? getText(data.link) ?? "Open link";

            if (!url) return null;

            return (
                <a
                    key={key}
                    href={url.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all underline"
                >
                    {label}
                </a>
            );
        }

        case "embed": {
            const url = safeWebUrl(data.embed);
            if (!url) {
                const sourceUrl = safeWebUrl(data.source);

                return sourceUrl ? (
                    <a
                        key={key}
                        href={sourceUrl.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all underline"
                    >
                        {getText(data.caption) ?? sourceUrl.href}
                    </a>
                ): null;
            }

            return (
                <figure key={key} className="relative w-full">
                    <div className="relative aspect-video overflow-hidden rounded-sm bg-black">
                        <iframe
                            src={url.href}
                            title={getText(data.caption) ?? "Embedded content"}
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                            className="h-full w-full object-contain"
                        />
                    </div>

                    {getText(data.caption) && (
                        <figcaption className="mt-2 text-xl text-center text-text2">
                            {getText(data.caption)}
                        </figcaption>
                    )}
                </figure>
            );
        }

        case "list": {
            const rawItems = data.items;
            if (!Array.isArray(rawItems)) return null;

            const items = rawItems.flatMap((item) => {
                if (typeof item === "string") {
                    return [{ content: item, children: [] as string[] }];
                }

                if (isRecord(item) && typeof item.content === "string") {
                    const children = Array.isArray(item.items)
                        ? item.items
                            .filter(
                                (child): child is string =>
                                    typeof child === "string",
                            )
                        : [];

                    return [{ content: item.content, children }];
                }

                return [];
            });

            const ordered = data.style === "ordered";
            const List = ordered ? "ol" : "ul";
            
            return (
                <List
                    key={key}
                    className={ordered ? "list-decimal pl-6": "list-disc pl-6"}
                >
                    {items.map((item, itemIndex) => (
                        <li key={`${key}-item-${itemIndex}`}>
                            {item.content}

                            {item.children.length > 0 && (
                                <ul className="list-disc pl-6">
                                    {item.children.map((child, childIndex) => (
                                        <li key={`${key}-child-${childIndex}`}>
                                            {child}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </List>
            );
        }

        case "table": {
            if (!Array.isArray(data.content)) return null;

            const rows = data.content
                .filter(Array.isArray)
                .map((row) =>
                    row.map((cell) => (typeof cell === "string" ? cell : null)),
                );

            const hasHeadings = data.withHeadings === true;
            const headingRow = hasHeadings ? rows[0] : undefined;
            const bodyRows = hasHeadings ? rows.slice(1) : rows;

            return (
                <div key={key} className="w-full overflow-x-auto">
                    <table className="w-full border-collapse border">
                        {headingRow && (
                            <thead>
                                <tr>
                                    {headingRow.map((cell, cellIndex) => (
                                        <th
                                            key={cellIndex}
                                            scope="col"
                                            className="border px-3 py-2 text-left font-bold"
                                        >
                                            {cell}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                        )}

                        <tbody>
                            {bodyRows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {row.map((cell, cellIndex) => (
                                        <td
                                            key={cellIndex}
                                            className="border px-3 py-2"
                                        >
                                            {cell}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )
        }
    }
}