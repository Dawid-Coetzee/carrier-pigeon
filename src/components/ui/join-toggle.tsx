"use client";

import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { toast } from "sonner";
import { startTransition } from "react";
import { useRouter } from "next/navigation";

import type { SubscriptionToCarrierPayload } from "@/src/config";
import Button from "./button";
import { useCarrierMembership } from "./carrier-membership-provider";

interface Props {
    carrierName: string;
    carrierId: string;
    className?: string;
}

export default function JoinToggle({
    carrierName,
    carrierId,
    className,
}: Props) {
    const router = useRouter();

    const { isMember, setMembership } = useCarrierMembership();

    const {mutate: subscribe, isPending: isSubLoading} = useMutation({
        mutationFn: async () => {
            const payload: SubscriptionToCarrierPayload = {
                carrierId,
            }

            await axios.post("/api/carrier/subscribe", payload)
        },
        onSuccess: () => {
            setMembership(true);

            toast.success("Joined Carrier", {
                description: `You have become a member of c/${carrierName}`
            })

            startTransition(() => {
                router.refresh();
            })
        }
        ,
        onError: (error) => {
            if (error instanceof AxiosError &&
                error.response?.status === 401
            ) {
                toast.error(
                    "Login required", {
                    description: "You need to login to join a carrier."
                })
                return;
            }

            toast.error("There was an error.", {
                description: "Could not join carrier."
            })
        },
    })

    const {mutate: leave, isPending: isLeaveLoading} = useMutation({
        mutationFn: async () => {
            const payload: SubscriptionToCarrierPayload = {
                carrierId,
            }

            const {data} = await axios.post("/api/carrier/leave", payload)
            return data as string;
        },
        onSuccess: () => {
            setMembership(false);
            
            toast.success("Left Carrier", {
                description: `You have become left of c/${carrierName}`
            })

            startTransition(() => {
                router.refresh();
            })

            
        }
        ,
        onError: (error) => {
            if (error instanceof AxiosError &&
                error.response?.status === 401
            ) {
                toast.error(
                    "Login required", {
                    description: "You need to login to leave a carrier."
                })
                return;
            }

            toast.error("There was an error.", {
                description: "Could not leave carrier."
            })
        },   
    })

    const isLoading = isSubLoading || isLeaveLoading

    return (
        <Button
            isLoading={isLoading}
            onClick={() => (isMember ? leave() : subscribe()) }
            className={className ?? ""}
        >
            {isMember? "Joined" : "Join"}
        </Button>
    );
}
