// Shared timing and spring behavior for Hannover's interaction language.
export const motionTokens = {
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  duration: { screen: 0.22, content: 0.25, art: 0.4 },
  spring: {
    badge: { type: "spring" as const, stiffness: 420, damping: 20 },
    navigation: { type: "spring" as const, stiffness: 450, damping: 35 },
    sheet: { type: "spring" as const, stiffness: 280, damping: 30 },
  },
};
