"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    type ReactNode,
} from "react";

interface MembershipState {
    isMember: boolean;
    memberCount: number;
}

interface MemberShipContextValue extends MembershipState {
    setMembership: (isMember: boolean) => void;
}

const CarrierMembershipContext = createContext<MemberShipContextValue | null>(null);

interface ProviderProps {
    initialIsMember: boolean;
    initialMemberCount: number;
    children: ReactNode;
}

export function CarrierMembershipProvider({
    initialIsMember,
    initialMemberCount,
    children,
}: ProviderProps) {
    const [membership, setMembershipState] = useState<MembershipState>({
        isMember: initialIsMember,
        memberCount: initialMemberCount,
    })

    useEffect(() => {
        setMembershipState({
            isMember: initialIsMember,
            memberCount: initialMemberCount,
        });
    }, [initialIsMember, initialMemberCount]);

    function setMembership(isMember: boolean) {
        setMembershipState((current) => {
            if (current.isMember === isMember) {
                return current;
            }

            return {
                isMember,
                memberCount: current.memberCount + ( isMember ? 1 : -1 ),
            };
        });
    }

    return (
        <CarrierMembershipContext.Provider
            value={{ ...membership, setMembership }}
        >
            {children}
        </CarrierMembershipContext.Provider>
    );
}

export function useCarrierMembership() {
    const membership = useContext(CarrierMembershipContext);

    if (!membership) {
        throw new Error(
            "userCarrierMembership must be used within CarrierMembershipProvider"
        );
    }

    return membership;
}