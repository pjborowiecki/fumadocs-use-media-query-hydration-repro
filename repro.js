import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><div id="root"></div>');
globalThis.window = window;
globalThis.document = window.document;
// A phone: `(width < 768px)` matches.
window.matchMedia = (media) => Object.assign(new window.EventTarget(), { matches: true, media });

const { createContext, createElement: h, Suspense, use } = await import('react');
const { renderToString } = await import('react-dom/server');
const { hydrateRoot } = await import('react-dom/client');
const { useMediaQuery } = await import('fumadocs-core/utils/use-media-query');

// Like `SidebarProvider` of fumadocs-ui.
const IsMobile = createContext(null);
const Provider = ({ children }) => h(IsMobile, { value: useMediaQuery('(width < 768px)') }, children);

// Like a docs page whose MDX chunk has not loaded yet when the page hydrates.
const Article = ({ content }) => h('article', null, typeof content === 'string' ? content : use(content));
const Page = ({ content }) =>
  h(Provider, null, h('main', null, h(Suspense, { fallback: h('p', null, 'Loading') }, h(Article, { content }))));

const root = document.getElementById('root');
root.innerHTML = renderToString(h(Page, { content: 'Server-rendered article' }));
const serverArticle = root.querySelector('article');
console.log('server HTML:      ', root.innerHTML);

const mdx = Promise.withResolvers();
hydrateRoot(root, h(Page, { content: mdx.promise }));
await new Promise((resolve) => setTimeout(resolve, 100));
console.log('while hydrating:  ', root.innerHTML);

mdx.resolve('Server-rendered article');
await new Promise((resolve) => setTimeout(resolve, 100));
console.log('after the MDX:    ', root.innerHTML);
console.log('server <article> kept:', root.querySelector('article') === serverArticle);
