# Cahier des charges commun — refonte multipage de Sayph

Dépôt : `C:\Users\steve\Desktop\sayph-site` (branche `refonte-multipage`). Site statique servi tel quel par GitHub Pages sous `/sayph-site/` : **pas de build, pas de npm install, aucune dépendance nouvelle**.

## Sayph
Studio basé en Algérie, travaille à distance pour toute la francophonie. Trois offres : **sites web** (vitrine ou boutique, rapide sur téléphone), **logiciels** (commandes, stocks, livraisons, tableaux de bord), **agents IA** (répondent aux clients sur WhatsApp et Instagram, jour et nuit, avec les vrais prix et stocks). Méthode : appel gratuit de 15 min → devis et première version → mise en place → suivi. Le nom : Saiph, étoile d'Orion, de l'arabe *sayf*, l'épée ; « nous forgeons les outils de votre entreprise ». Contact : WhatsApp +213 549 01 38 59 (`https://wa.me/213549013859?text=SAYPH`), Instagram et TikTok @sayph.studio, formulaires FormSubmit vers sayph.studio@gmail.com (`https://formsubmit.co/ajax/sayph.studio@gmail.com`).

## Structure (URLs avec barre finale)
`/` accueil · `/sites-web/` · `/logiciels/` · `/agents-ia/` · `/realisations/` (+ `/realisations/<projet>/`) · `/demarrer/` · `/studio/` · `/contact/` · `/mentions-legales/`.
Chaque page = `<dossier>/index.html`, construite à partir de `_gabarit/page.html` (en-tête, pied de page, chemins relatifs `../`). Lien de la page courante : `aria-current="page"`.

## Système visuel (à réutiliser, pas à réinventer)
- Charte : `brand/sayph.css` (crème #fbf4ea, carbone #0c0a09, rouge forge #d93a12, braise #ff8a1f ; Manrope, Syne pour le logo, Instrument Serif italique pour un mot d'accent `.accent-word`). Ne pas modifier ce fichier : chaque équipe met son CSS dans **`brand/pages/<page>.css`**.
- Kit du site déjà présent dans `assets/` : lire `assets/starter.html` (structure des sections, grille 12 colonnes `.grid .span-N .start-N`, `.section`, `.section-head`, `.card`, `.panel`, `.rows`, `.btn`, formulaires `.form .field`), `assets/ui/index.html` (maquettes d'interfaces : chat, stat, pipeline-board, window…), `assets/moments/gallery.html` (moments d'animation : `data-moment="..."`), `assets/motion/`, `assets/diagrams/`, `assets/effects/gallery.html`. L'accueil actuel `index.html` montre comment tout s'assemble.
- Skills à charger pour le design et le mouvement : `impeccable`, `taste-skill`, `motion-design` (et `apple-design` pour les micro-interactions). Respecter `prefers-reduced-motion`.

## Règles strictes
1. Aucun prix, avis, témoignage, client, logo client ou chiffre inventé (pas de « +50 projets », « 98 % satisfaits »…). Pas de délai chiffré promis hormis « appel de 15 minutes » et la méthode.
2. Toute démo / maquette d'interface est marquée visiblement **« Exemple »** (`<span class="sy-tag">Exemple</span>`), avec des noms fictifs.
3. Aucune donnée personnelle réelle à l'écran (noms, numéros, adresses de vraies personnes) — sauf les coordonnées publiques de Sayph ci-dessus.
4. Pas de logos officiels de tiers (WhatsApp, Instagram, Gmail, Google Sheets…) : icônes neutres ou texte. Les noms de plateformes en texte sont permis.
5. Ne jamais montrer le projet « find-skill ».
6. Français soigné, phrases courtes, vouvoiement. Accessibilité : un seul h1, hiérarchie des titres, contrastes AA, focus visible, `alt` pertinents, cibles tactiles ≥ 44 px.
7. Liens externes : `rel="noopener"` et `target="_blank"`.
8. Ne pas faire de `git commit` ni `git push` : le chef de projet s'en charge. Ne toucher QUE ses fichiers.

## Vérification (obligatoire avant de rendre)
Serveur local déjà lancé : `http://127.0.0.1:5600/sayph-site/` (sert le Bureau, donc le site est sous `/sayph-site/`).
Capture : `node "C:/Users/steve/AppData/Local/Temp/claude/37193cf72a01110b/ff911eff-46ac-4b71-98bb-dcc288cbe839/scratchpad/shot.cjs" <url> <sortie.png> <largeur> <hauteur>` (pleine page, affiche les erreurs JS et requêtes échouées). Capturer chaque page à 1440×900 et 390×844, regarder les images, corriger jusqu'à ce que ce soit net (pas de débordement horizontal, rien de cassé, animations visibles une fois chargées). Mettre les captures dans le bloc-notes, pas dans le dépôt.
