// The assistant panel (and the chat client it imports) is a separate chunk,
// fetched when a visitor shows intent: hover or focus on any button that
// opens it, or the first click.
export const loadPanel = () => import('./ChatPanel');

/** The header's "Talk to my AI": where focus goes if a panel's opener is gone. */
export const ASSISTANT_ENTRY_ID = 'assistant-entry';
