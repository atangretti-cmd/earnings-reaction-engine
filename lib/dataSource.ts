/**
 * Single source of truth for the "demo vs. production" data-source flag
 * shown in the UI's data-source indicator (see components/ui/Badge.tsx).
 * Deliberately a standalone, zero-dependency module — importing this
 * (rather than services/index.ts, which eagerly instantiates the full demo
 * data generator) keeps client-bundled components like the sidebar badge
 * from pulling server-only generation logic into the browser bundle.
 */
export const ACTIVE_DATA_SOURCE: "demo" | "production" = "demo";
