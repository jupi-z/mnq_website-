# Référence locale du fichier Figma

Source : [MonarQue Group — Site de lancement 2027](https://www.figma.com/design/CTr2Aa6jWxzCiEvubwYxTt/MonarQue-Group-%E2%80%94-Site-de-lancement-2027?node-id=4-12).

Les captures de pages complètes et les formats mobile exportés de Figma sont conservés dans `renders/`. `assets-contact-sheet.jpg` recense les images de la source ; les vecteurs exportés sont conservés dans `vectors/`. Ces éléments permettent de comparer le site sans demander à nouveau au service Figma ses URL d’export temporaires.

Les ressources utilisées par le site sont intégrées localement : les photos sélectionnées sont compressées en WebP sous `public/images/`, et les logos et motifs utiles en SVG sous `public/brand/`. Les exports bruts sous ce dossier sont des références de revue, ils ne sont pas téléchargés à la volée par le site.

## Captures

Les noms de fichiers reprennent les identifiants de nœuds Figma afin de conserver le lien avec les frames sources. Ils comprennent les pages institutionnelles, les variantes mobiles et les états de confirmation/erreur. Pour relancer les captures locales du site :

```bash
npm run build
npm run test:e2e
```

Les captures Playwright se trouvent ensuite dans `test-results/visual/`.
