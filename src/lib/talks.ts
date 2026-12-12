export const themes = ["classic", "minimalist", "keynote", "editorial"] as const;

export type Talk = {
  slug: string;
  title: string;
  label: string;
  description: string;
  theme: (typeof themes)[number];
  expandFollowUp?: boolean;
};
