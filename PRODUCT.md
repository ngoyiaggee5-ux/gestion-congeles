# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Équipe d'un commerce de produits congelés en RDC (affichage en CDF et USD) : vendeurs à la caisse, manager, administrateur du magasin. Utilisée au quotidien sur ordinateur (caisse fixe), tablette et téléphone. Le poids relatif caisse vs gestion n'est pas confirmé (question laissée sans réponse).

## Product Purpose
MBALA KWA SELEMANI gère un congélateur commercial : caisse (vente au détail et en gros, panier, paiement), stock froid (entrées, sorties, historique), facturation avec impression de ticket et QR de vérification, clients, utilisateurs par rôle, rapports de ventes, stock et bénéfices. Le succès : encaisser vite sans erreur, savoir exactement ce qu'il reste en stock, connaître ses vrais bénéfices.

## Operating Context
Interface en français. Rôles : admin (tout sauf vendre), manager (stock, rapports, facturation), vendeur (caisse, consultation). Tickets imprimés en noir et blanc sur imprimante thermique. Connexion internet parfois instable. Synchronisation multi-postes en direct. Déployée sur Hostinger (frontend statique React + API Laravel).

## Capabilities and Constraints
- Refonte visuelle uniquement : ne pas modifier la logique, les routes, les appels API, les données ni les permissions.
- Le thème est unique pour le magasin (palette synchronisée côté serveur : Forêt, Océan, Soleil, Ardoise, Baie ; clair/sombre) : ce mécanisme de réglage doit continuer de fonctionner.
- Stack existante : React 19, Vite 8, Bootstrap 5, react-bootstrap, Recharts. Pas de passage à une autre stack.
- Impression de facture : ticket compact noir et blanc, QR noir (déjà traité, à ne pas casser).
- Page « À propos » : crédit « Développé par BisoTech » avec logo `public/bisotech-logo.png`.

## Brand Commitments
Nom MBALA KWA SELEMANI et logo `public/Logo.jpeg` à conserver. Couleurs et style : laissés au choix du designer (réponse « Laisse-moi décider »), en cohérence avec le logo et le métier.

## Product Principles
- La caisse prime : vitesse, lisibilité et zéro ambiguïté sur les montants.
- Les chiffres (stock, totaux, bénéfices) doivent se lire d'un coup d'œil.
- Utilisable sur écran de caisse comme sur téléphone, avec des cibles tactiles confortables.
- Les actions destructives (supprimer facture, historique) restent claires et confirmées.
