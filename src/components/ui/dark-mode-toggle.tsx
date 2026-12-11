"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import Button from "./button";
import { Moon, Sun } from "lucide-react";
import ToggleLeft from "../icons/toggle-left";
import ToggleRight from "../icons/toggle-right";


export default function DarkModeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const mounted = useSyncExternalStore(
        () => () => {},
        () => true,
        () => false,
    );

    const isDark = mounted && resolvedTheme === "dark";

    return (
        <Button
            type="button"
            aria-label="Toggle color theme"
            aria-pressed={isDark}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            variant="plain"
            className="group hover:bg-transparent active:bg-transparent"
        >
            <Sun className="size-5" aria-hidden="true"/>

            <ToggleLeft
                className="size-8 group-hover:text-primary-button-active dark:hidden"
                aria-hidden="true"
            />
            <ToggleRight
                className="hidden size-8 group-hover:text-primary-button-active dark:block"
                aria-hidden="true"
            />

            <Moon className="size-5" aria-hidden="true" />
        </Button>
    );
}
