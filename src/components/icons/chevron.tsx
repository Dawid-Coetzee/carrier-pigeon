import { cn } from "@/src/lib/utils"
import { IconProps } from "@/src/types/icons"

export default function ChevronDown({ className, ...props }: IconProps) {
    return (
    <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        className={cn("size-5 text-text1", className)}
    >
        <path
            d="m6 9 6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
    )
}
