"use client";

import { useQuery } from "@tanstack/react-query";
import { Command, CommandInput, CommandItem, CommandEmpty, CommandGroup, CommandList } from "./command";
import { useCallback, useRef, useState } from "react";
import axios from "axios";
import { Carrier } from "@prisma/client";
import { usePathname, useRouter } from "next/navigation";
import debounce from "lodash.debounce";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import DefaultCommunityAvatar from "../icons/default-community-avatar";
import { useOnClickOutside } from "@/src/hooks/use-on-click-outside";
import { Label } from "./label";

export default function SearchBar() {
    const pathname = usePathname();

    return <SearchBarContent key={pathname} />;
}

function SearchBarContent() {
    const [input, setInput] = useState<string>("");

    const { data: queryResults, refetch, isFetched } = useQuery({
        queryFn: async () => {
            if (!input.trim()) return [];

            const response = await axios.get(`/api/search?q=${encodeURIComponent(input)}`);
            return response.data;
        },
        queryKey: ["search-query", input],
        enabled: false,
    })

    const request = debounce(async () => {
        await refetch()
    }, 300)

    const debounceRequest = useCallback(() => {
        request()
    }, [request]);

    const router = useRouter();
    const commandRef = useRef<HTMLDivElement>(null);

    useOnClickOutside(commandRef, () => {
        setInput("");
    })

    return (
        <>
            <Label htmlFor="search-bar" className="sr-only">
                Search for Carriers on Carrier Pigeon
            </Label>
            <Command id="search-bar" className="relative w-full max-w-2xl flex items-center z-50 overflow-visible" ref={commandRef}>
                <CommandInput
                    value={input}
                    onValueChange={(text) => {
                        setInput(text);
                        debounceRequest();
                    }}
                    className="w-full outline-none border-none focus:border-none focus:outline-none"
                    placeholder="Search for Carriers on Carrier Pigeon"
                />
                
                {input.length > 0 && (
                    <CommandList
                        className="absolute bg-primary-button-normal top-full inset-x-0 shadow rounded-lg border-2"
                    >
                        {isFetched && (
                            <CommandEmpty>
                                No Results Found.
                            </CommandEmpty>
                        )}
                        {(queryResults?.length ?? 0) > 0 && (
                            <CommandGroup
                                heading="Communities"
                            >
                                {queryResults?.map((carrier: Carrier) => (
                                    <CommandItem 
                                        key={carrier.id}
                                        onSelect={(name) => {
                                            router.push(`/c/${name}`);
                                            router.refresh();
                                        }}
                                        value={carrier.name}
                                        className="rounded-lg bg-primary-button-normal"
                                    >
                                        <div className="w-full hover:bg-destructive rounded-lg flex gap-2 items-center p-1 cursor-pointer">
                                            <Avatar className="size-4 shrink-0 md:size-6">
                                                <AvatarImage src={carrier.avatar as string | Blob | undefined} alt={`c/${carrier.name}'s Avatar`} />
                                                <AvatarFallback>
                                                    <DefaultCommunityAvatar className="size-3 md:size-4" />
                                                </AvatarFallback>
                                            </Avatar>
                                            <span>c/{carrier.name}</span>
                                        </div>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}
                    </CommandList>
                )}
            </Command>
        </>
    );
}
