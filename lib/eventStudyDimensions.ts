/**
 * Shared between the Event Study server page and the client-side
 * CompareDimensionSelector. Deliberately NOT in a "use client" file —
 * importing a plain object/type from a client-boundary module into a
 * Server Component can resolve to an opaque client reference on the
 * server instead of the real value, so shared constants used by both
 * sides must live in a plain module like this one.
 */
export const COMPARE_DIMENSIONS = {
  guidance: { label: "Guidance: Raised vs. Lowered", groupALabel: "Guidance Raised", groupBLabel: "Guidance Lowered" },
  epsResult: { label: "EPS: Beat vs. Miss", groupALabel: "Beat EPS", groupBLabel: "Missed EPS" },
  revenueResult: { label: "Revenue: Beat vs. Miss", groupALabel: "Beat Revenue", groupBLabel: "Missed Revenue" },
  reaction: { label: "1-Day Reaction: Positive vs. Negative", groupALabel: "Positive Reaction", groupBLabel: "Negative Reaction" },
} as const;

export type CompareDimension = keyof typeof COMPARE_DIMENSIONS;
