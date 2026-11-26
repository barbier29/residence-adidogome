/*
 * Réglages généraux du site. C'est le premier fichier à remplir.
 * Tout ce qui est marqué « À REMPLACER » est un exemple.
 */
window.SITE = {
  // Nom provisoire : la marque définitive sera proposée par le directeur artistique et validée par Roy.
  nom: "Résidence Adidogomé",
  accroche: "Six appartements meublés, d'une à trois chambres, à Adidogomé (Lomé)",

  // Mode démonstration : affiche un bandeau « version de travail » tant que les vraies données ne sont pas saisies.
  // Passer à false uniquement quand photos et coordonnées sont réelles et validées par Roy.
  demo: false, // mis en ligne avec l'accord de Roy (26/11) ; seule l'épingle de l'immeuble reste provisoire

  ville: "Lomé",
  quartier: "Adidogomé",
  pays: "Togo",

  // Numéro WhatsApp au format international, sans + ni espaces. Les prix sont donnés sur demande à ce numéro.
  whatsapp: "22893717106",
  telephoneAffiche: "+228 93 71 71 06",
  email: "",                            // vide : le lien e-mail est masqué. À remplir si Roy veut une adresse.

  // Paiement : pas de virement bancaire. Devises acceptées en plus du FCFA.
  paiement: "mobile money (Mixx by Yas, Moov Money) ou en espèces",
  devises: "FCFA, euros et dollars",

  arrivee: "14h00",
  depart: "11h00",
  acomptePourcent: 30, // part demandée pour confirmer une réservation (à valider par Roy)

  // Durées minimales : court séjour en nuits, long séjour en mois.
  minCourt: 2,
  minLong: 1,

  // Position de l'immeuble (épingle sur la carte, point de départ des temps de trajet).
  // PROVISOIRE : centre du quartier, à remplacer par l'épingle Google Maps de l'immeuble envoyée par Roy.
  immeuble: { lat: 6.1770, lon: 1.1700, provisoire: true },
  carte: { zoom: 15 },

  // Lieux de repère. Distance et temps en voiture estimés depuis l'immeuble (voir trajet() dans commun.js).
  reperes: [
    { nom: "Aéroport international Gnassingbé Eyadéma", icone: "plane", lat: 6.1656, lon: 1.2545 },
    { nom: "Université de Lomé", icone: "briefcase", lat: 6.1745, lon: 1.2130 },
    { nom: "Grand Marché et centre-ville de Lomé", icone: "home", lat: 6.1287, lon: 1.2219 },
    { nom: "Plage de Lomé (boulevard du Mono)", icone: "droplet", lat: 6.1262, lon: 1.2300 }
  ],

  // Photos de la section « L'immeuble » : [id du logement, numéro de la photo (à partir de 0), légende].
  mosaique: [
    ["baobab", 0, "Séjour, 3e étage"],
    ["iroko", 6, "Cuisine, 2e étage"],
    ["baobab", 24, "Salle de bain, 3e étage"],
    ["karite", 8, "Chambre, rez-de-chaussée"],
    ["baobab", 9, "Terrasse, 3e étage"]
  ],

  // Avis clients réels uniquement (prénom + mois + texte), jamais inventés.
  avis: [],

  reseaux: { instagram: "", facebook: "", tiktok: "" }
};
