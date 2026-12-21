import type { ReactNode } from 'react';
export declare function navigateShell(to: string): void;
export default function ShellLink({ to, className, children, }: {
    to: string;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
