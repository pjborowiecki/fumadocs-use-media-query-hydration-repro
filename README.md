# `useMediaQuery()` and a Suspense boundary that is still hydrating

Reproduction for a Fumadocs issue: `useMediaQuery()` from `fumadocs-core` updates synchronously after hydration, so a page that matches the query (such as `(width < 768px)` on a phone) loses the server HTML of a Suspense boundary that is still hydrating.

```sh
npm install
npm run repro
```

`repro.js` server-renders a provider that calls `useMediaQuery('(width < 768px)')`, like Fumadocs' `SidebarProvider`, above `<main><Suspense><article /></Suspense></main>`. It then hydrates it in jsdom with `matchMedia` matching, while the article's content is still pending, like a docs page whose MDX chunk has not loaded yet.

Output with `fumadocs-core` 16.19.11:

```
server HTML:       <main><!--$--><article>Server-rendered article</article><!--/$--></main>
while hydrating:   <main><p>Loading</p></main>
after the MDX:     <main><article>Server-rendered article</article></main>
server <article> kept: false
```
