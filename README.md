# بوابة أعضاء الكشفية الحسنية المغربية — Portail Membres SHM

Application web + mobile (Android via Capacitor) pour les membres de la
Jamâa Scoute Hassania Marocaine (fouj Omar Al Farouk, Safi) : connexion,
profil, documents, séances (حصص), présence, rapports, aناشيد, boîte à
idées. Interface entièrement en arabe (RTL).

Ce fichier remplace l'ensemble des anciens fichiers de documentation
(guides de déploiement multiples, notes d'état, etc.), qui étaient
devenus incomplets ou contradictoires entre eux. C'est désormais le seul
document de référence du projet.

---

## 1. Stack technique

- **Frontend** : React 18 + React Router 6 (SPA) + TypeScript + Vite + TailwindCSS 3, UI basée sur Radix UI / `client/components/ui`.
- **Backend** : Express, intégré au serveur de dev Vite (`server/`), déployé en production comme fonctions Netlify (`netlify/functions/`).
- **Base de données** : Supabase (PostgreSQL). Le site ne parle **jamais** directement à Supabase : tout passe par le serveur, qui seul détient `SUPABASE_SERVICE_ROLE_KEY`.
- **Mobile** : build Android packagé via Capacitor 6 (`appId: ma.alamal.scoutisme.portail`).
- **Authentification** : JWT (bcrypt pour les mots de passe), signé côté serveur, valable **60 jours**.

## 2. Structure du dépôt

```
client/                  # SPA React
├── pages/                # Une page = une route (voir § 4)
├── components/           # Header, Footer, Sidebar, Layout, ui/...
├── context/AuthContext.tsx
├── lib/
│   ├── api.ts, api-config.ts
│   └── offline/          # tout le sous-système hors-ligne (voir § 5)
server/                  # Express : routes API, middlewares (auth, sécurité, rate-limit)
netlify/functions/        # Les mêmes routes, exposées en fonctions Netlify v2 pour la prod
shared/api.ts             # Types partagés client/serveur
database/                 # Scripts SQL (schémas, migrations, seed) — voir § 7
.builder/rules/*.mdc      # Règles consommées par l'éditeur visuel Builder.io (ne pas toucher)
```

## 3. Variables d'environnement

| Variable | Rôle |
|---|---|
| `JWT_SECRET` | Signature des tokens de session. **Doit être différent** de celui du portail Chefs (deux applis distinctes). |
| `CORS_ORIGIN` | Liste (séparée par virgules) des origines web autorisées. L'appli Android (`capacitor://localhost`) est déjà autorisée par défaut. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Accès serveur à Supabase (jamais exposées au client). |
| `SECURE_DOCUMENTS_KEY` | Clé de chiffrement pour la fonctionnalité « documents sécurisés » (backend encore présent, page retirée du frontend — voir § 4). |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Envoi d'e-mails (confirmation de compte, PIN, notifications aux chefs). |
| `PORT`, `PING_MESSAGE` | Config serveur divers / debug. |

Aucune variable `VITE_SUPABASE_*` n'est nécessaire côté portail membres :
l'app ne lit/écrit Supabase qu'à travers le serveur.

## 4. Pages et routes

| Route | Page | État |
|---|---|---|
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/account-confirmation` | Publiques | OK |
| `/dashboard` | Accueil (الرئيسية) — documents téléchargeables | OK |
| `/my-profile`, `/account` | ملفي الشخصي | OK |
| `/membership` | العضوية (انخراط) | OK |
| `/scout-law` | قانون الكشاف | OK |
| `/anachid` | أناشيد — paroles + sauvegarde locale + export PDF imprimable | OK (sauvegarde locale corrigée, voir § 5) |
| `/reports`, `/reports/:id`, `/add-report` | التقارير | OK |
| `/sessions` | حصص | OK |
| `/attendance` | الحضور | Fonctionnelle mais **volontairement non branchée à une base de données** — fonctionnement figé en l'état jusqu'à nouvel ordre |
| `/sync-cache` | مساحة التخزين — infos membre + QR hors-ligne + chants sauvegardés + auto-diagnostic de stockage (voir § 5) | OK |
| `/ideas` | صناديق الأفكار | OK |
| `/program` | البرنامج | OK |

Supprimées (plus de route, plus d'entrée dans le menu latéral) : la
Galerie (`/gallery`) et les Documents secrets (`/secure-documents`). Le
code backend correspondant (`server/routes/gallery.ts`,
`/api/secure-documents`, `/api/gallery`) existe encore mais n'est plus
accessible depuis l'application — à retirer plus tard si confirmé inutile.

## 5. Sous-système hors-ligne / stockage local (`client/lib/offline/`)

Trois mécanismes de stockage local coexistent, chacun avec son propre
usage :

- **`sessionStore.ts`** — session de connexion (60 jours). Web :
  `localStorage`. Natif (APK) : `@capacitor/preferences`, parce que le
  `localStorage` d'une WebView native n'est pas garanti de survivre à la
  fermeture du process par l'OS.
- **`idb.ts` + `syncQueue.ts` + `qrOfflineStore.ts`** — file d'attente de
  synchronisation (confirmations de présence par QR/PIN scannées hors
  ligne), basée sur IndexedDB, avec gestion d'erreurs systématique
  (`safeIdb`, jamais d'échec silencieux).
- **Chants sauvegardés localement** (page أناشيد) — même logique
  web/natif que `sessionStore.ts` (`localStorage` / `@capacitor/preferences`),
  réécrite récemment : l'ancienne version passait par IndexedDB sans
  aucun log d'erreur, ce qui la rendait indiagnostiquable en cas d'échec
  silencieux (cause la plus probable : IndexedDB qui échoue sans
  déclencher `onerror` dans certains contextes de WebView/aperçu).

**Auto-diagnostic** : la page مساحة التخزين (`/sync-cache`) contient
maintenant un bouton « تشغيل الفحص » qui teste en direct `localStorage`,
`IndexedDB` et `@capacitor/preferences`, et affiche le résultat
directement à l'écran (sans avoir besoin des outils de développement).
À utiliser en priorité si une fonctionnalité de sauvegarde locale semble
ne rien faire.

**Point de vigilance connu pour l'APK native** : `@capacitor/preferences`
ne fonctionne que si le projet natif a été resynchronisé après son
ajout : `npm run cap:sync` (= `npx cap sync android`), puis rebuild. Un
APK installé avant cette resynchronisation peut échouer silencieusement
sur tous les appels `Preferences.*`.

## 6. Commandes

```bash
npm run dev            # serveur de dev (Vite + Express intégré)
npm run build           # build client + serveur (web)
npm run build:apk-web   # build web packagé pour l'APK (dist/apk)
npm run cap:sync        # synchronise le projet Android après tout changement de plugin Capacitor
npm run typecheck       # tsc
npm run test            # vitest
npm run format.fix      # prettier --write .
```

## 7. Base de données

`database/` contient les scripts SQL (schémas, migrations, seed). **Ce
dossier contient plusieurs variantes de schéma historiques qui se
chevauchent** (`schema.sql`, `schema-clean.sql`, `schema-optimized.sql`,
`schema-v2-supabase-optimized.sql`, `shm-complete-schema.sql`,
`shm-members-production.sql`, etc.) : ce ménage n'a volontairement **pas**
été fait ici, faute de moyen de savoir laquelle de ces variantes est
réellement celle appliquée sur le projet Supabase en production. À
auditer manuellement avant suppression.

Sécurité : la clé Supabase `service_role` n'est utilisée que côté
serveur. `JWT_SECRET` doit être unique à ce portail (différent du
portail Chefs). Ordre à respecter en cas de migration SQL touchant les
permissions : déployer le code des deux portails *avant* d'appliquer un
script de verrouillage de base.

## 8. Déploiement

- **Web** : Netlify. Les routes `/api/*` sont servies par
  `netlify/functions/` ; certaines (login, register, reset password,
  save-documents) utilisent un shim Fetch API natif
  (`_shared/express-shim.ts`) plutôt que `serverless-http`, car ce
  dernier a déjà corrompu des corps de requête JSON sur ce projet.
- **Android** : `npm run build:apk-web` puis `npm run cap:sync`, build
  dans Android Studio. Ne pas oublier de resynchroniser à chaque ajout
  de plugin Capacitor (voir § 5).
