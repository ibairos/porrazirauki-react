import react from "@vitejs/plugin-react";
import {defineConfig} from "vitest/config";


export default defineConfig({
    plugins: [react()],
    // import "pages/..." instead of "../../pages/...", as tsconfig.json says.
    resolve: {tsconfigPaths: true},
    // The variables that the code can see. Never put a secret in one of them.
    envPrefix: "REACT_APP_",
    server: {port: 3000},
    build: {
        // nginx and deploy.sh know these two folders, see DEPLOY.md.
        outDir: "build",
        assetsDir: "static",
        // Phones up to about five years old.
        target: ["es2020", "chrome87", "edge88", "firefox78", "safari14"],
        // The styles are twice as big if they are written for older ones.
        cssTarget: ["chrome89", "edge89", "firefox89", "safari15"],
        // One file, always in the same order: Cloudscape's styles depend on it.
        cssCodeSplit: false,
        // Inside the styles, everybody would download the small fonts of alphabets that nobody uses here.
        assetsInlineLimit: file => file.endsWith(".woff2") || file.endsWith(".woff") ? false : undefined,
        // What players use is in one file on purpose, see App.tsx.
        chunkSizeWarningLimit: 1500
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: "src/setupTests.ts",
        mockReset: true,
        // Nobody answers there: a test that forgets to mock a request must not reach the real API.
        env: {REACT_APP_API_URL: "http://localhost:1"},
        // GitHub's machines are a few times slower than a laptop.
        testTimeout: 20000,
        // It imports CSS, which only Vite knows how to read.
        server: {deps: {inline: [/@cloudscape-design/]}}
    }
});
