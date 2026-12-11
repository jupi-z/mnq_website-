# Direction visuelle — Site 2027

La source visuelle est le fichier Figma « MonarQue Group — Site de lancement 2027 » (`CTr2Aa6jWxzCiEvubwYxTt`). Les captures desktop et mobile exportées sont archivées sous `docs/figma-reference/renders/` pour permettre la comparaison hors ligne.

## Système visuel

- Palette : encre/forêt `#132A24`, papier ivoire `#FAF9F6`, vert pâle `#E9EFE8`, sable `#EFEBE1`, gris texte `#68756E`.
- Typographie : Manrope pour l’interface et les textes ; Instrument Serif en accent éditorial.
- Composition : grandes marges, titres à forte échelle, alternance de fonds clairs et de sections vert pâle/sable, photos plein cadre dans les cartes et héros.
- Marque : fichiers SVG transparents dans `public/brand/`; tracés inchangés.
- Photos : images issues des ressources Figma, optimisées en WebP local dans `public/images/`.
- Mouvement : transitions discrètes ; les préférences `prefers-reduced-motion` du système sont respectées.

Le CSS responsive garde la composition du prototype tout en évitant le débordement à 320 px. Les liens, formulaires, navigation et contrôles disposent d’états de focus clavier.
