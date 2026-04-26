# Poissonnerie de Tunisie

E-commerce de poissonnerie tunisienne en ligne, inspiré de sardinafish.it. Bilingue Français / Arabe (RTL), prix en Dinar Tunisien, livraison en Tunisie, paiement en ligne ou à la livraison.

## Architecture

- **Monorepo** pnpm avec un seul artifact web : `poissonnerie` (React + Vite, port 23815, base path `/`).
- **API** : `artifacts/api-server` (Express 5) à `/api`.
- **Base de données** : PostgreSQL via Drizzle (`lib/db`).
- **API spec & codegen** : OpenAPI dans `lib/api-spec/openapi.yaml`, régénération avec `pnpm --filter @workspace/api-spec run codegen` produit les hooks React (`@workspace/api-client-react`) et les schémas Zod (`@workspace/api-zod`).
- **Auth** : Clerk (`@clerk/express`, `@clerk/react`). Variables `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` provisionnées via `setupClerkWhitelabelAuth`.

## Routes principales (frontend)

`/`, `/catalogue`, `/categorie/:slug`, `/produit/:slug`, `/panier`, `/commande`, `/paiement/:orderId`, `/commande/confirmation/:orderId`, `/compte` (et sous-routes), `/a-propos`, `/contact`, `/sign-in/*?`, `/sign-up/*?`.

## Routes principales (API)

- Public : `/api/home/landing`, `/api/categories`, `/api/categories/:slug`, `/api/products`, `/api/products/:slug`, `/api/products/featured`, `/api/products/bestsellers`, `/api/cart/quote`, `/api/contact`.
- Auth requis : `/api/me`, `/api/me/addresses[/:id]`, `/api/me/dashboard`, `/api/orders[/:id]`, `/api/orders/:id/pay`.

## Modèles DB

`categories`, `products`, `addresses`, `orders` + `order_items`, `contact_messages`. Schéma dans `lib/db/src/schema/`.

## Logique métier

- Devise : TND (3 décimales, format `38,500 DT`).
- Livraison : 7 DT côte / 9 DT centre / 12 DT sud, **gratuite à partir de 150 DT**. TVA 7%.
- Paiement : carte (simulation, carte test `4000000000000002` refusée), à la livraison, virement bancaire.
- Stock décrémenté de manière atomique à la création de commande.
- Référence commande : `PT-YYYYMMDD-XXXX`.
- Téléphones validés au format tunisien `[+216]XXXXXXXX`.
- 24 gouvernorats tunisiens disponibles dans `artifacts/api-server/src/lib/governorates.ts`.

## Données de seed

Script `artifacts/api-server/src/seed.ts` (exécuter via `pnpm dlx tsx artifacts/api-server/src/seed.ts`) : 6 catégories (Poissons frais, Fruits de mer, Surgelés, Conserves, Préparations, Poissons fumés) + 32 produits avec photos réelles dans `artifacts/poissonnerie/public/products/`.

## i18n

- Langue par défaut : `fr`. Bascule vers `ar` (Tunisien) dans le header.
- Stockage de la langue dans localStorage via Zustand (`src/lib/i18n.ts`).
- `dir="rtl"` appliqué automatiquement sur `<html>` quand la langue est arabe.
- Tous les modèles backend exposent `nameFr/nameAr`, `descriptionFr/descriptionAr`, etc.

## État du panier

Zustand store persisté dans localStorage (`src/lib/cart.ts`). Le serveur recalcule les totaux via `POST /api/cart/quote` (source de vérité).
