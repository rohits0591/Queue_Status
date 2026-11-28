import { defineConfig } from "vite";

// Library build: bundles src/queue-scroll.ts (+ Lit) into one self-registering
// IIFE file, dist/queue-scroll.js, which the Agent Desktop loads via "script".
export default defineConfig({
    build: {
        lib: {
            entry: "src/queue-scroll.ts",
            name: "QueueScroll",
            formats: ["iife"],
            fileName: () => "queue-scroll.js",
        },
        emptyOutDir: true,
        sourcemap: true,
    },
    server: { port: 5173, cors: true },
    preview: { port: 4173, cors: true },
});
