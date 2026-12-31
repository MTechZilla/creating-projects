import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

// Imported by next.config.ts, so a missing variable stops the build.
export const env = createEnv({
    server: {},
    client: {
        NEXT_PUBLIC_APP_URL: z.url(),
    },
    experimental__runtimeEnv: {
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    },
});
