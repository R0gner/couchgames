/** Who somebody can be. There are more than seats, so there is always a free one. What they look like is in client/figures.tsx. */
export const FIGURES = ['cat', 'grandpa', 'dog', 'lady', 'bear', 'pirate', 'owl', 'girl', 'hedgehog', 'penguin', 'frog', 'snowman'] as const;
export type FigureId = (typeof FIGURES)[number];
export const isFigure = (look: unknown): look is FigureId => FIGURES.includes(look as FigureId);
