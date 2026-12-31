"use client";

import "./globals.css";

type GlobalErrorProps = {
    error: unknown;
    retry: () => void;
};

// Replaces the root layout when the layout itself fails, so it needs its own <html>.
export default function GlobalError({ retry }: GlobalErrorProps) {
    return (
        <html lang="en">
            <body>
                <title>Something went wrong</title>
                <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
                    <h1 className="text-2xl font-semibold">
                        Something went wrong
                    </h1>
                    <button
                        type="button"
                        className="underline"
                        onClick={() => retry()}
                    >
                        Try again
                    </button>
                </main>
            </body>
        </html>
    );
}
