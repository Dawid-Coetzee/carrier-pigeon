"use client";

import { useQuery } from "@tanstack/react-query";
import { Command, CommandInput, CommandItem, CommandEmpty, CommandGroup, CommandList } from "./command";
import { useCallback, useState } from "react";
import axios from "axios";
import { Carrier, Prisma } from "@prisma/client";
import { useRouter } from "next/navigation";
import debounce from "lodash.debounce";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar";
import DefaultCommunityAvatar from "../icons/default-community-avatar";

export default function SearchBar() {
    const [input, setInput] = useState<string>("");

    const { data: queryResults, refetch, isFetched, isFetching } = useQuery({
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

    return (
        <Command className="relative w-full max-w-2xl flex items-center z-50 overflow-visible ">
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
                                    onSelect={(e) => {
                                        router.push(`/c/${e}`);
                                        router.refresh();
                                    }}
                                    value={carrier.name}
                                    className="rounded-lg bg-primary-button-normal"
                                >
                                    <div className="w-full hover:bg-destructive rounded-lg flex gap-2 items-center p-1">
                                        <Avatar className="size-4 shrink-0 md:size-6">
                                            <AvatarImage src={carrier.avatar as string | Blob | undefined} alt={`c/${carrier.name}'s Avatar`} />
                                            <AvatarFallback>
                                                <DefaultCommunityAvatar className="size-3 md:size-4" />
                                            </AvatarFallback>
                                        </Avatar>
                                        <a href={`/c/${carrier.name}`}>c/{carrier.name}</a>
                                    </div>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    )}
                </CommandList>
            )}
        </Command>
    );
}
