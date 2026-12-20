import type { MouseEvent, ReactNode } from 'react';

export function navigateShell(to: string) {
    window.history.pushState(null, '', to);
    window.dispatchEvent(new PopStateEvent('popstate'));
}

export default function ShellLink({
    to,
    className,
    children,
}: {
    to: string;
    className?: string;
    children: ReactNode;
}) {
    const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
            return;
        }

        event.preventDefault();
        navigateShell(to);
    };

    return (
        <a href={to} className={className} onClick={onClick}>
            {children}
        </a>
    );
}
