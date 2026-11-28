/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_ORG_ID?: string;
    readonly VITE_AGENT_ID?: string;
    readonly VITE_TEAM_ID?: string;
    readonly VITE_ACCESS_TOKEN?: string;
    readonly VITE_REGION?: string;
    readonly VITE_CHANNELS?: string;
    readonly [key: string]: string | boolean | undefined;
}
