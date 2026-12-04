// The assistant panel (and the chat client it imports) is a separate chunk,
// fetched when a visitor shows intent: hover, focus or a press on any button
// that opens it, or the opening itself. Import this only from Client
// Components: a Server Component importing it would make the panel a client
// reference of every page and load it up front.
export type PanelModule = typeof import('./ChatPanel');

let loaded: PanelModule | undefined;

export const loadPanel = () =>
  import('./ChatPanel').then((module) => {
    loaded = module;
    return module;
  });

/** The panel's module if it has arrived, so an opening can render it at once. */
export const loadedPanel = () => loaded;

/** Starts the fetch ahead of an opening; a failure shows when the panel opens. */
export const preloadPanel = () => {
  loadPanel().catch(() => {});
};
