# MonarQue Group — Site de lancement 2027

Reconstruction bilingue du portail institutionnel selon le fichier Figma « MonarQue Group — Site de lancement 2027 ». L’implémentation conserve le socle Next.js et l’export statique du dépôt, et remplace les anciennes pages Atlas.

## Pages

- Accueil (`/fr/`, `/en/`)
- Solutions et pages Zamurek, Monarque Connect et HappiGuest
- Le Groupe, Services, Partenariats et Contact
- Mentions légales et Confidentialité
- Confirmation après acceptation de l’envoi du courriel (`contact/recu`, exclue du sitemap)

Le site est présenté comme un portail institutionnel préopérationnel. Les pages ne prétendent pas que les activités commerciales ont commencé. Le formulaire transmet les demandes au relais SMTP isolé du site, qui les envoie à `contact@monarquegrp.com`. Voir `services/contact-relay/README.md` pour la configuration et le déploiement. L’envoi automatique reste inactif tant que les identifiants SMTP ne sont pas installés comme secrets sur le VPS.

## Développement et validation

Prérequis : Node.js 22 et npm.

```bash
npm ci
npm run typecheck
npm run build
node scripts/check-static.mjs
npx playwright install chromium
npm run test:e2e
```

La sortie statique est écrite dans `out/`. Pour l’inspecter localement après compilation :

```bash
python -m http.server 4173 --directory out
```

Puis ouvrir `http://127.0.0.1:4173/fr/` ou `/en/`. Les écrans desktop et mobile exportés du fichier Figma sont conservés dans `docs/figma-reference/renders/`; les photos sont fournies en WebP optimisé dans `public/images/` et les logos utilisés par le site en SVG dans `public/brand/`.

## Indexation

Le build est non indexable par défaut. `NEXT_PUBLIC_SITE_READY=true` exige `MONARQUE_RELEASE_APPROVED=YES` conformément à `docs/RELEASE.md`. La garde est une trace d’approbation humaine, pas une validation juridique automatique.

## Documentation

- `docs/figma-reference/README.md` — source, exports locaux et correspondance des références.
- `docs/DESIGN.md` — principes d’implémentation et tokens du fichier Figma.
- `docs/RELEASE.md` — conditions de publication et indexation.
- `docs/DEPLOIEMENT.md` — exploitation et retour arrière.

Les changements sont gérés par Git et revue de code. Aucun back-office ni base de données éditoriale n’est ajouté.
