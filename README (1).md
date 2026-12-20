# Caribbean Supermarket — Site web

Site web vitrine en plusieurs pages, en français, pour **Caribbean Supermarket S.A.**, un supermarché de détail situé à Pétion-Ville, Port-au-Prince (Haïti), fondé en 1995.

Le site présente le magasin, ses catégories de produits et ses projets communautaires. Il permet aussi aux clients d'envoyer un message ou de **composer une liste de produits à commander**, qui est transmise via le formulaire de contact.

C'est un **site statique** : HTML, CSS et JavaScript « vanilla », avec Bootstrap 5 chargé depuis un CDN. Il n'y a ni étape de compilation ni serveur applicatif (le formulaire de contact utilise [Formspree](https://formspree.io)).

---

## Table des matières

1. [Technologies utilisées](#technologies-utilisées)
2. [Structure du projet](#structure-du-projet)
3. [Les pages](#les-pages)
4. [Les fichiers JavaScript](#les-fichiers-javascript)
5. [Ordre de chargement des scripts](#ordre-de-chargement-des-scripts)
6. [Lancer le site en local](#lancer-le-site-en-local)
7. [Configuration et mise à jour du contenu](#configuration-et-mise-à-jour-du-contenu)
8. [Charte graphique](#charte-graphique)
9. [Accessibilité et performances](#accessibilité-et-performances)
10. [Problèmes connus et points à corriger](#problèmes-connus-et-points-à-corriger)

---

## Technologies utilisées

| Domaine | Outils |
|---|---|
| Balisage | HTML5, `lang="fr"` |
| Style | Bootstrap 5.3.8 (CDN) + CSS personnalisé (`Page.css` et une feuille de style par page) |
| Polices | Montserrat (titres), Dancing Script (en-tête de l'accueil), Segoe UI / polices système (texte) |
| Scripts | JavaScript natif (ES6+), sans framework ni bundler |
| Formulaire | Formspree (requête `fetch` en POST, réponse JSON) |
| Carte | Intégration Google Maps (`<iframe>`) |
| Stockage | `localStorage` (état du menu, liste de commande) |

---

## Structure du projet

Les pages HTML font référence aux dossiers suivants. Tous les chemins sont relatifs : le site peut donc être hébergé dans n'importe quel dossier.

```
/
├── index.html          Accueil
├── apropos.html        À propos
├── services.html       Catalogue / catégories de produits
├── projets.html        Projets communautaires
├── contact.html        Contact, liste de commande, carte
│
├── css/
│   ├── Page.css        Styles communs (barre de navigation, bannière, pied de page, boutons, variables)
│   ├── nav-search.css  Barre de recherche de la navigation et liste de suggestions
│   ├── index.css       Styles de la page d'accueil
│   ├── apropos.css     Styles de la page À propos
│   ├── services.css    Styles de la page Services
│   ├── projets.css     Styles de la page Projets
│   └── contact.css     Styles de la page Contact
│
├── js/
│   ├── base.js         Comportements communs (chargé sur toutes les pages)
│   ├── nav-search.js   Recherche dans la navigation + données du catalogue (CS_DATA)
│   ├── index.js        Accueil : carrousel d'avis, animations
│   ├── apropos.js      À propos : compteurs, effets des cartes, tableau de l'équipe
│   ├── services.js     Services : filtres, recherche, carrousel des catégories
│   ├── projets.js      Projets : animations, image de remplacement, lightbox
│   ├── contact.js      Contact : liste de commande, formulaire, chargement de la carte
│   └── order-options.js  (facultatif) choix par produit, exposés sous CS_OPTIONS
│
└── imag/               Toutes les images (logo, photos de produits, icônes, bannières)
```

> **Fichiers reçus :** les pages HTML, les fichiers JavaScript et un ancien fichier `page.css` regroupé. Le fichier `navesearch.js` envoyé correspond à `js/nav-search.js` (voir [Problèmes connus](#problèmes-connus-et-points-à-corriger)). Les feuilles de style de chaque page et `order-options.js` n'ont pas été fournis : ils sont décrits ici uniquement d'après l'usage qu'en font le HTML et le JS.

---

## Les pages

Toutes les pages partagent la même ossature : une **barre de navigation** collante (logo + 5 liens), une **bannière** (`.page-hero`, sauf l'accueil qui utilise `.hero`), le contenu de la page et un **pied de page** commun avec l'adresse, l'email, les numéros de téléphone et les liens TikTok / Instagram.

### `index.html` — Accueil
- Grande bannière avec le nom de l'enseigne et un bouton vers la page des services.
- **« Nos produits »** : une grille de six cartes cliquables (Pâtisserie, Cosmétiques, Fêtes, Fruits & légumes, Viandes, Maison), qui renvoient toutes vers `services.html`.
- **Carrousel d'avis clients** (`#avis`) : les diapositives sont générées par `index.js` à partir d'un tableau JavaScript. L'en-tête affiche la note moyenne et le nombre d'avis, calculés à partir de ce tableau.
- Section **« Nos petits clients satisfaits »** avec une photo et un lien vers les avis.

### `apropos.html` — À propos
- Bannière avec le titre de la page et une photo.
- **Chiffres clés** (`.stats-section`) : année de fondation (1995), années d'expérience (calculées automatiquement à partir de 1995) et « N°1 » en Haïti. Les nombres s'animent à l'apparition à l'écran.
- **Notre histoire** : fondation en 1995, puis déménagement au 51 Rue Métellus après le séisme du 12 janvier 2010.
- **Points clés** (adresse, produits locaux et importés, n°1) et **valeurs** (qualité, variété, service client, engagement) présentés sous forme de cartes.
- **« Notre administration »** : un tableau à deux colonnes (nom / fonction). Pour ajouter une personne, copiez une ligne `<tr>…</tr>` dans `.team-table`.

### `services.html` — Services / catalogue
- Bannière avec un bouton qui défile jusqu'au catalogue.
- **Carrousel de catégories** (`.cat-rail`) : 12 pastilles avec flèches et défilement par glisser à la souris.
- **Catalogue** (`#catalog`) avec un champ de recherche, un compteur de résultats en direct et un bouton « Tout afficher ».
- 12 sections de catégories contenant des cartes produits (`.p-card`) : Pâtisserie & boulangerie, Desserts, Viandes, Fruits & légumes, Boissons, Maison, Beauté, Pharmacie, Scolaire, Fêtes, Sport, Pet food.
- Chaque section possède un attribut `data-label` contenant des mots-clés de recherche supplémentaires (par exemple « boucherie poulet boeuf porc poisson »).
- Accepte `services.html?q=riz` pour ouvrir la page avec une recherche déjà appliquée.

### `projets.html` — Projets
- Bannière avec des liens rapides vers les trois sections.
- **Soutien aux produits locaux** (« Fait en Haïti ») : texte, liste et image.
- **Dons** (« Rien ne se perd, tout se partage ») : les produits proches de leur date d'expiration mais encore propres à la consommation sont donnés à Food for the Poor, à la crèche Orphomina et à d'autres fondations.
- **Produits faits maison** (« Préparés par Caribbean ») : jus naturels, plats de fruits et pain, en trois cartes.
- Bandeau d'appel à l'action vers la page de contact.
- Les images s'ouvrent dans une **lightbox** ; si une image est introuvable, un cadre de remplacement (« 📷 Image à venir ») s'affiche à sa place.

### `contact.html` — Contact
- Coordonnées (adresse, deux numéros de téléphone, email) et image des horaires d'ouverture (`imag/horaire.jpg`, cliquable pour l'agrandir).
- **Liste de commande** (`#commande`) : recherche dans le catalogue, ajout de produits, modification des quantités, puis envoi de la liste.
- **Formulaire de contact** (`#contactForm`) : nom, email, téléphone, sujet, message (2000 caractères maximum). Les sujets proposés sont *Question générale*, *Commande spéciale*, *Services (pharmacie, Noël, etc.)* et *Autre*.
- **Section carte** (`#plan`) : carte Google Maps intégrée et boutons « Itinéraire » et « Ouvrir dans Maps ».

---

## Les fichiers JavaScript

### `base.js` — commun à toutes les pages
1. Mesure la hauteur réelle de la barre de navigation et la stocke dans la variable CSS `--nav-h` (utilisée pour les positions « sticky »).
2. Détecte la page courante à partir de l'URL et marque le lien correspondant comme `active` / `aria-current="page"`.
3. Crée le **bouton « retour en haut »** et ajoute une ombre à la barre de navigation dès que l'on défile. Le lien « Retour en haut » du pied de page utilise le même défilement fluide.
4. Expose la fonction globale **`reveal('.selecteur')`**, qui fait apparaître des éléments en fondu au défilement (IntersectionObserver). Elle respecte `prefers-reduced-motion` et retire ses classes après l'animation pour que les effets au survol continuent de fonctionner.
5. Ajoute un **bouton de menu** (☰ / ✕) qui rétracte ou déploie les liens de navigation sur ordinateur. L'état est mémorisé dans `localStorage` sous la clé `navRetracted`.

### `nav-search.js` — recherche dans la navigation (pages À propos, Projets, Contact)
Ajoute une barre de recherche avec suggestions dans `#mainNav`. Il définit aussi le tableau du catalogue partagé et le publie sous **`window.CS_DATA`**, afin que `contact.js` puisse le réutiliser. Chaque entrée de `CS_DATA` est un tableau de cette forme (tel que lu par `contact.js`) :

```
[ id, titreCategorie, ?, motsCles[], [ [nomArticle, cheminImage], … ] ]
```

### `index.js` — Accueil
- Appelle `reveal()` sur les cartes produits, les titres, le carrousel et le bloc « clients satisfaits ».
- Applique un style de secours si `imag/smile.jpg` ne se charge pas.
- **Carrousel d'avis** : modifiez le tableau `reviews` (`name`, `service`, `rating`, `text`). Le script construit les diapositives, les points de navigation, le résumé de la note moyenne, la lecture automatique (6 s, en pause au survol et au focus), les flèches, le balayage tactile et un nombre de cartes par écran adaptatif (lu dans la variable CSS `--per-view`).

### `apropos.js` — À propos
- `reveal()` sur les blocs principaux.
- Numérote automatiquement les cartes (01, 02, 03…) et ajoute un trait vert animé sur les cartes de valeurs.
- Effet de **lumière et d'inclinaison 3D** au survol des cartes, à la souris uniquement (désactivé avec « moins de mouvement »).
- **Compteurs animés** : `data-count="1995"` compte jusqu'à un nombre fixe ; `data-since="1995"` compte jusqu'au nombre d'années écoulées ; `data-suffix="+"` ajoute du texte après le nombre.
- Les lignes du tableau de l'équipe apparaissent une par une.

### `services.js` — Services
- Construit un index de recherche à partir de chaque `.p-card` (titre, méta, badge, libellé de la section), insensible aux accents et à la casse.
- **Filtrage** par pastille de catégorie et par texte, avec compteur en direct, message « aucun résultat » et bouton de réinitialisation.
- **Carrousel de catégories** : flèches précédent/suivant, état activé/désactivé et glisser-déposer à la souris.
- Animations d'apparition au défilement pour les éléments `data-pop`.
- **Recherche dans la navigation** (créée ici, car cette page ne charge pas `nav-search.js`) : suggestions regroupées en *Catégories* et *Articles*, navigation au clavier (↑ ↓ Entrée Échap), attributs ARIA de type combobox et surbrillance de la carte choisie.
- Lit le paramètre `?q=` dans l'URL.

### `projets.js` — Projets
- `reveal()` sur les textes, les images, la boîte de dons et les cartes.
- Cadre de remplacement lorsqu'une image ne peut pas se charger.
- Apparition progressive de la liste à puces et des pastilles de partenaires.
- Légère inclinaison 3D des grandes images (appareils à souris uniquement).
- **Lightbox** basée sur l'élément natif `<dialog>` : cliquez sur une image (ou appuyez sur Entrée/Espace) pour l'agrandir ; fermeture avec ×, un clic sur le fond ou Échap.

### `contact.js` — Contact
- **Liste de commande**
  - Les articles sont stockés dans `localStorage` sous la clé `cs-order-list`, avec des quantités comprises entre 1 et 99.
  - Les articles proviennent de `window.CS_DATA` ; s'il est absent, le script lit et analyse `services.html` avec `fetch` (cela ne fonctionne que si le site est servi en HTTP).
  - Des choix facultatifs par produit (par exemple les différents shampooings d'un article « Soins cheveux ») proviennent de `window.CS_OPTIONS`.
  - Un produit absent du catalogue peut être ajouté en texte libre.
  - Le bouton « Envoyer ma demande » présélectionne le sujet *Commande spéciale*, rédige un message prêt à l'emploi et défile jusqu'au formulaire.
  - Lien direct depuis une autre page : `contact.html?produit=Riz#commande`.
- **Formulaire** : compteur de caractères en direct, validation Bootstrap, champ piège (`_gotcha`) contre les robots, envoi par `fetch` vers Formspree sans rechargement, messages de succès et d'erreur, et bouton « Envoyer un autre message ». La liste de commande est vidée après un envoi réussi.
- **Carte** : affiche un indicateur de chargement jusqu'à ce que l'iframe soit prête (délai de sécurité de 3,5 s).

---

## Ordre de chargement des scripts

L'ordre est important, car `reveal()` et `CS_DATA` sont partagés entre les fichiers :

| Page | Scripts, dans l'ordre |
|---|---|
| `index.html` | Bootstrap → `base.js` → `index.js` |
| `apropos.html` | Bootstrap → `base.js` → `nav-search.js` → `apropos.js` |
| `projets.html` | Bootstrap → `base.js` → `nav-search.js` → `projets.js` |
| `contact.html` | `base.js` → `nav-search.js` → `contact.js` (le bundle Bootstrap devrait aussi être chargé ; voir la liste des points à corriger) |
| `services.html` | Bootstrap → `base.js` → `services.js` |

Tous les scripts de page utilisent `defer` : ils s'exécutent dans l'ordre indiqué, une fois le HTML analysé. (`contact.js` devrait aussi être précédé de `order-options.js` si vous utilisez des choix par produit.)

---

## Lancer le site en local

Aucune installation n'est nécessaire. Comme `contact.js` peut utiliser `fetch('services.html')` et que Formspree refuse les requêtes depuis `file://`, utilisez un petit serveur local plutôt que d'ouvrir les fichiers par double-clic :

```bash
# Python 3
python -m http.server 8000

# ou Node
npx serve .
```

Ouvrez ensuite <http://localhost:8000>.

Pour mettre le site en ligne, envoyez simplement le dossier complet chez n'importe quel hébergeur statique (GitHub Pages, Netlify, Vercel ou un hébergement web classique).

---

## Configuration et mise à jour du contenu

| Je veux… | Où faire la modification |
|---|---|
| Faire fonctionner le formulaire de contact | Dans `contact.html`, remplacer `https://formspree.io/f/VOTRE_ID` par votre véritable adresse Formspree |
| Changer l'adresse, les téléphones, l'email, les réseaux sociaux | Le bloc du pied de page, répété dans chaque fichier HTML (ainsi que les coordonnées de `contact.html`) |
| Modifier les avis clients | Tableau `reviews` en haut du code du carrousel dans `js/index.js` |
| Ajouter ou retirer un membre de l'équipe | Lignes `<tr>` du `.team-table` dans `apropos.html` |
| Ajouter un produit | Copier un `<article class="p-card">` dans la bonne `<section class="cat-section">` de `services.html` ; l'ajouter aussi à `CS_DATA` dans `nav-search.js` pour qu'il soit disponible dans la liste de commande |
| Ajouter une catégorie | Ajouter une pastille `.cat-chip` (avec `data-cat`) et une section `.cat-section` de même `id` avec un `data-label` dans `services.html` |
| Changer les horaires d'ouverture | Remplacer l'image `imag/horaire.jpg` |
| Changer l'emplacement de la carte | Modifier les URL Google Maps dans la section `#plan` de `contact.html` |
| Changer les couleurs de la marque | Variables CSS en haut de `css/Page.css` |

---

## Charte graphique

Définie dans `Page.css` sous forme de variables CSS :

| Variable | Valeur | Utilisation |
|---|---|---|
| `--navy` | `#04346f` | Couleur principale, titres, cartes |
| `--navy-dark` | `#021f42` | Dégradés, pied de page |
| `--green` | `#0cd531` | Accent, boutons, coches |
| `--green-dark` | `#09a824` | Survol des boutons |
| `--ice` | `#f2fafa` | Texte clair sur fond sombre |
| `--bg` | `#f4f8fb` | Fond de page |
| `--text` / `--muted` | `#1f2d3d` / `#5a6b7d` | Texte principal et secondaire |

Composants communs : `.btn-cta` (bouton vert arrondi), `.section-title` (titre souligné de vert), `.page-hero` (bannière à bas courbé), `.site-footer` (pied de page en dégradé bleu marine) et les styles de cartes utilisés sur plusieurs pages. La catégorie Noël / fêtes utilise une bordure supérieure rouge (`#ff3b30`).

---

## Accessibilité et performances

- Zones sémantiques (`nav`, `main`, `header`, `section`, `footer`), hiérarchie de titres cohérente et `aria-label` sur les boutons-icônes.
- Prise en charge du clavier pour le carrousel, les suggestions de recherche, la liste de commande et la lightbox, avec des régions ARIA « live » qui annoncent les résultats de recherche et les changements de liste.
- Les animations sont désactivées pour les utilisateurs ayant activé `prefers-reduced-motion`.
- Les images utilisent `loading="lazy"` et des textes `alt` descriptifs ; les emojis décoratifs sont marqués `aria-hidden`.
- Dans le script de contact, le texte saisi par l'utilisateur est inséré avec `textContent` (et non `innerHTML`) pour éviter toute injection HTML.

---

## Problèmes connus et points à corriger

Ces points ont été relevés en lisant le code fourni :

1. **`navesearch.js` est incomplet.** Le fichier envoyé ne contient qu'une seule ligne (`window.CS_DATA = DATA;`) et `DATA` n'est jamais défini, ce qui provoque une erreur. Le HTML l'attend sous `js/nav-search.js`. Vérifiez que la version complète (le code de recherche et le tableau `DATA`) se trouve bien dans votre projet, et que le nom du fichier correspond aux balises `<script>` (`nav-search.js` et non `navesearch.js`).
2. **`services.js` utilise une variable non définie.** La dernière ligne utilise `fromHash`, qui n'est jamais déclarée : elle provoque une `ReferenceError` une fois la page initialisée. Déclarez-la (par exemple `const fromHash = location.hash.length > 1;`) ou supprimez-la.
3. **`contact.html` contient un `>` en trop** après la dernière balise `<script>` (`…contact.js"></script>>`), ce qui affiche un `>` visible en bas de page. Le bundle JavaScript de Bootstrap ne semble pas non plus chargé sur cette page, alors que le bouton du menu mobile en a besoin.
4. **Formspree est un espace réservé** (`VOTRE_ID`) : le formulaire affiche le message d'erreur tant qu'il n'est pas remplacé.
5. **`order-options.js` est mentionné dans `contact.js` mais n'est pas chargé** dans `contact.html`. Ajoutez `<script src="js/order-options.js" defer></script>` avant `contact.js` si vous voulez des choix par produit.
6. **La page d'accueil n'a pas de recherche dans la navigation** : `index.html` ne charge pas `nav-search.js` (et le commentaire du HTML mentionne un `main.js` inexistant ; c'est `base.js` qui ajoute le bouton du menu).
7. **Casse des noms de fichiers.** Certaines pages utilisent `imag/fandv.jpeg` et d'autres `imag/fandV.jpeg` ; c'est le cas aussi de `imag/CB.JPG`. Cela fonctionne sous Windows, mais sur les serveurs Linux (sensibles à la casse, donc la plupart des hébergeurs) les images ne s'afficheront pas si la casse ne correspond pas exactement au vrai fichier. Choisissez une seule graphie et utilisez-la partout.
8. **Contenu provisoire à revoir :** les avis clients de `index.js` (un commentaire demande de les remplacer par de vrais avis ; certains sont en anglais et d'autres contiennent des fautes), certains textes `alt` copiés d'une section à l'autre dans `services.html` (les images de Pet food sont décrites comme « Articles de sport ») et des coquilles comme « cosmestiques » ou « Nourritures » (mieux : « Nourriture »).
9. **Les styles envoyés sont périmés.** Le fichier `page.css` fourni est un ancien fichier regroupé ; les pages actuelles s'appuient sur des feuilles de style séparées par page qui n'ont pas été fournies.

---

© Caribbean Supermarket. Tous droits réservés.
