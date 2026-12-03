// The assistant panel (and the chat client it imports) is a separate chunk,
// fetched when a visitor shows intent: hover or focus on any button that
// opens it, or the first click. Import this only from Client Components: a
// Server Component importing it would make the panel a client reference of
// every page and load it up front.
export const loadPanel = () => import('./ChatPanel');
