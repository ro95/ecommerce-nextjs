# CLAUDE.md

> Contexte projet, lu automatiquement par Claude Code et les subagents.
> Ce fichier = **comment on travaille** sur ce repo.

## 1. Nature du projet

- Type : **application Next.js (App Router)** fullstack légère, sans base de données.
- But en une phrase : MVP e-commerce (galerie produits **PLP** + **panier**), démo Senior Frontend.
- Statut : POC d'évaluation **avec exigence production-grade** (archi, perf, sécurité et trade-offs comptent autant que la feature). Pas de raccourci jetable.
- Historique : ce projet a été **migré depuis un SSR custom (Vite + Express)** vers Next.js. Toute l'infra serveur maison (`/server`, points d'entrée SSR, TanStack Query pour le dehydrate/hydrate) a été retirée au profit des primitives natives de Next (RSC, Server Actions, cache `fetch`).

## 2. Stack réelle

Framework / rendu :

- **Next.js 15.5.x**, App Router. **Server Components par défaut**, `"use client"` au plus bas niveau de l'arbre, uniquement quand l'interactivité l'exige.
- **React 19.2.x** / **react-dom 19.2.x** (≥ 19.0.1 — voir note sécurité §6).
- **TypeScript 5.x, mode strict ON** (pas de `any`, types explicites aux frontières).
- Styling : **CSS Modules** (zéro runtime, scoping statique — choix orienté perf). Police via **@fontsource/poppins** (importée dans `app/layout.tsx`). Tokens de design dans `src/styles/variables.css`.
- Images : **next/image** (optimisation + `sizes`/`priority` pour le LCP).

Données & état :

- **Pas d'API métier, pas de DB.** La data produits vient de l'API publique **FakeStore** (`https://fakestoreapi.com/products`).
- Accès data : **RSC + `fetch` direct** dans `src/lib/server/fakestore.ts` (`import 'server-only'`), avec le **cache natif de Next** (`next: { revalidate }`, ISR) et **validation Zod** des réponses upstream.
- **Pas de TanStack Query** (supprimé à la migration : la PLP est rendue côté serveur, le panier vit côté client).
- Panier : **Zustand** (store + persistance localStorage, `skipHydration`) + **XState** (machine optimistic/rollback). Synchronisation via une **Server Action** (`src/features/cart/syncCart.action.ts`), pas un endpoint HTTP.
- **Zod** : valider les réponses FakeStore (côté serveur) et l'input de la Server Action panier.

## 3. Scripts

- Install : `npm install`
- Dev : `npm run dev` (Next dev server)
- Build : `npm run build`
- Preview prod : `npm run start` (après `build`)
- Lint : `npm run lint` (ESLint flat config + plugin Next)
- Typecheck : `npm run typecheck` (`tsc --noEmit`)
- Tests : `npm run test` (Vitest, environnement jsdom)
- Watch tests : `npm run test:watch`
- Couverture : `npm run test:coverage`
- Format : `npm run format` (Prettier)

## 4. Tests

- Runner : **Vitest** (un seul environnement **jsdom** ; le projet serveur Node a disparu avec le SSR custom).
- Config : `vitest.config.mts` (ESM ; `@vitejs/plugin-react` + `vite-tsconfig-paths` pour les alias `@/` et `@shared/`). PostCSS inline vide pour ne pas hériter d'une config Tailwind/PostCSS d'un dossier parent.
- Outillage front : **Testing Library + user-event** (unit / intégration / comportement).
- Validation : **Zod**.

Frontières NON négociables à couvrir (un trou ici = point d'arrêt) :

- **Panier — optimistic update** : tester le **rollback sur erreur** (hook debug `__FORCE_CART_ERROR__`), pas seulement le happy path.
- **Data serveur** : la validation Zod rejette un payload upstream corrompu ; le cas API indisponible lève une `UpstreamError` typée et dégrade proprement (la page rend un état d'erreur + bouton retry).

Légitimement non testé (pas un trou) :

- Composants purement présentationnels sans logique.
- Le rendu pixel / le layout responsive (vérif manuelle, voir §7).

## 5. Data

- MCP data connecté : **aucun**. Migration : **N/A** (pas de DB).
- Lecture produits via `fetchProducts()` / `fetchProductById(id)` dans `src/lib/server/fakestore.ts`.
- Le panier vit côté client (Zustand + localStorage). Les écritures FakeStore (POST/PUT) sont **factices** : ne pas s'appuyer dessus. La Server Action panier re-valide l'input et renvoie un succès simulé.
- Variables d'env (toutes optionnelles, valeurs par défaut sûres) : `UPSTREAM_API_URL`, `UPSTREAM_TIMEOUT_MS`, `PRODUCTS_REVALIDATE_S`. **Ne jamais committer de secret.**

## 6. Sécurité

- **CVE-2025-55182 (RSC / React2Shell, RCE non authentifiée, CVSS 10.0)** : nécessite **React ≥ 19.0.1** et une version Next patchée. Versions actuelles (React 19.2, Next 15.5) **OK**. À re-vérifier en pré-déploiement à chaque bump.
- **CSP par nonce** : `middleware.ts` génère un nonce par requête et pose la `Content-Security-Policy` — **en production uniquement** (en dev, retourne `NextResponse.next()` pour ne pas casser le HMR).
- **Headers statiques** : `next.config.ts` → `headers()` pose `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS, `X-DNS-Prefetch-Control`.
- `next/image` autorise `fakestoreapi.com` via `images.remotePatterns`.
- Ne jamais logguer un secret, ne jamais hardcoder une clé.

## 7. Design review

- Outil de diff visuel : **NON** (aucune maquette Figma fournie).
- Vérification visuelle **manuelle responsive à 1440 / 768 / 375** (le brief évalue l'« Adaptability »), signalée comme non automatisée dans le handoff.

## 8. Conventions locales (priment sur les défauts des agents)

- Structure imposée :
  - `app/` : routes App Router (`layout.tsx`, `page.tsx`, `cart/page.tsx`, `not-found.tsx`), Server Components par défaut.
  - `src/` : `features/` (products, cart), `components/`, `lib/` (dont `lib/server/` pour le code `server-only`), `styles/`.
  - `shared/types.ts` : **contrat de types** (schémas Zod + types dérivés) partagé app/serveur.
  - `public/` : assets statiques.
- **Frontière RSC / client** : un composant qui utilise hooks, state, events ou `next/navigation` porte `'use client'`. Garder cette directive au plus bas niveau possible.
- TS strict, pas de `any`. Pas de logique métier dans les composants UI (extraire en hooks / store / machine).
- Pas de nombre / chaîne magique : constante nommée ou token.
- Commits **atomiques et lisibles** (l'historique est un critère d'évaluation).
- Tout trade-off non trivial : commenter le « pourquoi » **et** le consigner (README / docs).

## 9. Pièges connus de ce repo

- **Frontière serveur/client** : ne pas importer `src/lib/server/*` (marqué `server-only`) depuis un composant client. Les données serveur descendent en props vers les composants `'use client'`.
- **next/image en mode `fill`** : le parent doit être `position: relative` (cf. `ProductCard.module.css`). Pas de `width`/`height` sur l'`<img>` en mode `fill`.
- **Server Actions** : toujours `async` (un fichier `'use server'` n'exporte que des fonctions async).
- **FakeStore** : lecture seule fiable ; les écritures sont simulées et ne persistent pas.
- **Pollution PostCSS** : une config Tailwind/PostCSS présente dans un dossier parent (ex. `~`) peut être ramassée par la recherche ascendante. Neutralisé côté tests via `css.postcss` inline dans `vitest.config.mts`. Le build Next n'est pas affecté (il ne lit que la config racine du projet).
- **Hydratation panier** : `persist` est en `skipHydration` ; le store démarre vide côté serveur et client (pas de mismatch) puis se réhydrate côté client via `useHydrateCart`.

## 10. Frontière agents (rappel)

- 🟩 `frontend-expert` → `app/`, `src/features`, `src/components`, `src/styles` : PLP, panier (Zustand + XState), perf client, a11y, RSC/client.
- 🟦 `backend-expert` → `src/lib/server`, `middleware.ts`, `next.config.ts`, Server Actions : data layer FakeStore + cache, validation Zod, security headers/CSP.
- 🤝 Contrat → `shared/types.ts`.
