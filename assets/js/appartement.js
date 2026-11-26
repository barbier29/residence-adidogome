/* Page d'un logement : présentation, calendrier, demande de prix sur WhatsApp. */
(function () {
  var S = window.SITE, u = window.U;
  u.initPage();

  // PARAMS_BIEN permet de passer les paramètres quand l'adresse ne peut pas les porter (prévisualisation).
  var q = new URLSearchParams(window.PARAMS_BIEN || location.search);
  var bien = window.BIENS.filter(function (b) { return b.id === q.get("id"); })[0];
  if (!bien) {
    document.getElementById("contenu").innerHTML = '<div class="page-texte"><h1>Logement introuvable</h1><p>Ce lien ne correspond à aucun de nos logements.</p><a class="btn btn-principal" href="./#logements">Voir tous les logements</a></div>';
    document.getElementById("barre-mobile").remove();
    return;
  }

  var aCourte = bien.offres.indexOf("courte") > -1, aLongue = bien.offres.indexOf("longue") > -1;
  var etat = {
    offre: (q.get("offre") === "longue" && aLongue) || !aCourte ? "longue" : "courte",
    debut: null, fin: null,
    voyageurs: Math.min(+q.get("voyageurs") || Math.min(2, bien.voyageurs), bien.voyageurs),
    mois: +q.get("mois") || 1,
    erreur: ""
  };
  // Dates reçues depuis la recherche de l'accueil, gardées seulement si la période est libre.
  var qa = q.get("arrivee"), qd = q.get("depart");
  if (qa && qd && qa >= u.aujourdhui() && qd > qa && u.periodeLibre(bien, qa, qd) && u.nuits(qa, qd) >= S.minCourt) { etat.debut = qa; etat.fin = qd; }
  var arriveeLongue = qa && qa >= u.aujourdhui() ? qa : "";

  /* ---------- En-tête du logement ---------- */
  var surface = bien.surface ? bien.surface + " m²" : "";
  document.title = bien.nom + " · " + bien.type + " à Adidogomé, Lomé | " + S.nom;
  document.querySelector('meta[name="description"]').content = bien.resume + " " + bien.type + (surface ? ", " + surface : "") + ", jusqu'à " + bien.voyageurs + " personnes, à Adidogomé (Lomé).";
  document.getElementById("nom").textContent = bien.nom;
  document.getElementById("fil-nom").textContent = bien.nom;
  document.getElementById("sous-titre").innerHTML =
    "<span>" + u.icone("pin") + "Adidogomé, Lomé</span><span>" + u.esc(bien.type) + "</span><span>" + u.esc(bien.etage) + "</span>" + (surface ? "<span>" + surface + "</span>" : "") + "<span>" + bien.voyageurs + " personnes max</span>";
  document.getElementById("resume").textContent = bien.resume;
  document.getElementById("wa-flottant").href = u.lienWhatsApp("Bonjour, j'ai une question sur le logement « " + bien.nom + " ».");
  var waPrix = document.getElementById("wa-prix");
  waPrix.href = u.lienWhatsApp("Bonjour, quel est le prix de l'" + bien.nom + " (" + bien.type + ") à Adidogomé ?");
  waPrix.target = "_blank"; waPrix.rel = "noopener";
  document.getElementById("lien-itineraire").href = "https://www.google.com/maps/dir/?api=1&destination=" + S.immeuble.lat + "," + S.immeuble.lon;

  /* ---------- Galerie : 5 photos en tête, toutes les photos dans la visionneuse ---------- */
  var ph = bien.photos || [], choix = (bien.galerie || [0, 1, 2, 3, 4]).filter(function (i) { return ph[i]; });
  var galerie = document.getElementById("galerie");
  galerie.innerHTML = ph.length ? choix.map(function (idx, i) {
    return '<button type="button" class="g-case ' + (i ? "g-autre" : "g0") + '" data-photo="' + idx + '" aria-label="Agrandir : ' + u.esc(ph[idx].piece) + '">' +
      u.visuel(bien, idx, ph[idx].piece, i ? 'sizes="(min-width: 768px) 22vw, 100vw"' : 'sizes="(min-width: 768px) 55vw, 100vw" fetchpriority="high" loading="eager"').replace(' loading="lazy"', i ? ' loading="lazy"' : "") + "</button>";
  }).join("") + '<button type="button" class="btn btn-clair g-tout" data-tout>' + u.icone("image") + "Voir les " + ph.length + " photos</button>"
    : ["Séjour", "Chambre", "Cuisine", "Salle d'eau", "Extérieur"].map(function (l, i) {
      return u.visuel(bien, i, l).replace('<div class="ph"', '<div class="ph ' + (i ? "g-autre" : "g0") + '"');
    }).join("");

  var album = document.getElementById("album"), visio = document.getElementById("visionneuse"), courant = 0;
  if (ph.length) {
    // L'album range les photos par pièce, dans l'ordre de la visite.
    var pieces = [];
    ph.forEach(function (p, i) { var g = pieces[pieces.length - 1]; if (!g || g.nom !== p.piece) pieces.push(g = { nom: p.piece, idx: [] }); g.idx.push(i); });
    document.getElementById("album-titre").textContent = bien.nom + " · " + ph.length + " photos";
    document.getElementById("album-pieces").innerHTML = pieces.map(function (g) {
      return '<a href="#piece-' + g.idx[0] + '">' + u.esc(g.nom) + " <span>" + g.idx.length + "</span></a>";
    }).join("");
    document.getElementById("album-corps").innerHTML = pieces.map(function (g) {
      return '<section class="album-piece" id="piece-' + g.idx[0] + '"><h3>' + u.esc(g.nom) + '</h3><div class="album-grille">' + g.idx.map(function (i) {
        return '<button type="button" class="' + (ph[i].vertical ? "v" : "") + '" data-photo="' + i + '">' + u.visuel(bien, i, g.nom, 'sizes="(min-width: 900px) 40vw, 100vw"') + "</button>";
      }).join("") + "</div></section>";
    }).join("");
  }
  function montrer(i) {
    courant = (i + ph.length) % ph.length;
    var p = ph[courant];
    document.getElementById("visio-img").innerHTML = '<img src="' + u.esc(p.src) + '" alt="' + u.esc(bien.nom + ", " + p.piece.toLowerCase()) + '">';
    document.getElementById("visio-legende").textContent = p.piece + " · " + (courant + 1) + " / " + ph.length;
    // Précharge la suivante pour que le défilement soit instantané.
    new Image().src = ph[(courant + 1) % ph.length].src;
  }
  function ouvrirVisio(i) { montrer(i); if (visio.showModal && !visio.open) visio.showModal(); }
  function ouvrirAlbum() { if (album.showModal) album.showModal(); }
  galerie.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-tout")) ouvrirAlbum(); else ouvrirVisio(+b.dataset.photo);
  });
  album.addEventListener("click", function (e) {
    var b = e.target.closest("[data-photo]"); if (b) ouvrirVisio(+b.dataset.photo);
    if (e.target.closest("[data-fermer]")) album.close();
  });
  visio.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && b.dataset.pas) montrer(courant + +b.dataset.pas);
    else if ((b && b.hasAttribute("data-fermer")) || e.target === visio || e.target.id === "visio-img") visio.close();
  });
  visio.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") montrer(courant + 1);
    if (e.key === "ArrowLeft") montrer(courant - 1);
  });
  var x0 = null;
  visio.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  visio.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) montrer(courant + (dx < 0 ? 1 : -1));
  });
  [album, visio].forEach(function (d) { d.querySelectorAll("[data-fermer]").forEach(function (b) { b.innerHTML = u.icone("x"); }); });
  visio.querySelector('[data-pas="-1"]').innerHTML = u.icone("left");
  visio.querySelector('[data-pas="1"]').innerHTML = u.icone("right");

  document.getElementById("chiffres").innerHTML = [
    surface ? ["surface", surface, "Surface"] : ["home", bien.etage, "Étage"],
    ["users", bien.voyageurs + " pers.", "Capacité"],
    ["bed", bien.chambres ? bien.chambres + " chambre" + (bien.chambres > 1 ? "s" : "") : "Studio", bien.lits],
    ["bath", bien.sdb + " salle" + (bien.sdb > 1 ? "s" : "") + " de bain", surface ? bien.etage : ""]
  ].map(function (c) { return '<div class="chiffre">' + u.icone(c[0]) + "<strong>" + u.esc(c[1]) + "</strong><span>" + u.esc(c[2]) + "</span></div>"; }).join("");

  document.getElementById("description").innerHTML = bien.description.map(function (p) { return "<p>" + u.esc(p) + "</p>"; }).join("");
  document.getElementById("equipements").innerHTML = bien.equipements.map(function (k) {
    var e = u.EQUIPEMENTS[k]; return e ? "<li>" + u.icone(e.i) + u.esc(e.t) + "</li>" : "";
  }).join("");

  var regles = [];
  if (aCourte) regles.push("Court séjour : " + S.minCourt + " jours minimum.");
  if (aLongue) regles.push("Long séjour : à partir de " + S.minLong + " mois" + (bien.libreLe ? ", libre à partir du " + u.dateLongue(bien.libreLe) : "") + ".");
  regles.push("Arrivée à partir de " + S.arrivee + ", départ avant " + S.depart + ".");
  regles.push("Acompte de " + S.acomptePourcent + " % pour confirmer, solde à l'arrivée.");
  regles.push("Paiement par " + S.paiement + " : " + S.devises + " acceptés. Pas de virement bancaire.");
  if (bien.equipements.indexOf("ascenseur") > -1) regles.push("Immeuble avec ascenseur.");
  regles.push("Accueil et remise des clés par notre équipe sur place.");
  document.getElementById("regles").innerHTML = regles.map(function (r) { return "<li>" + u.icone("check") + "<span>" + u.esc(r) + "</span></li>"; }).join("");

  /* ---------- Calendriers (page + fenêtre) synchronisés ---------- */
  var calPage = null, calModale = null;
  function surDates(d, f) {
    etat.debut = d; etat.fin = f; etat.erreur = "";
    [calPage, calModale].forEach(function (c) { if (c && (c.debut !== d || c.fin !== f)) { c.debut = d; c.fin = f; c.message = ""; c.rendre(); } });
    rendreResa();
  }
  if (aCourte) {
    calPage = new u.Calendrier(document.getElementById("cal-page"), bien, { debut: etat.debut, fin: etat.fin, onChange: surDates });
    calModale = new u.Calendrier(document.getElementById("cal-modale"), bien, { debut: etat.debut, fin: etat.fin, onChange: function (d, f) { surDates(d, f); if (d && f) setTimeout(function () { modale.close(); }, 250); } });
  } else {
    document.getElementById("bloc-dispo").remove();
  }
  var modale = document.getElementById("modale-dates");
  modale.querySelectorAll("[data-fermer]").forEach(function (b) { if (!b.textContent.trim()) b.innerHTML = u.icone("x"); b.addEventListener("click", function () { modale.close(); }); });
  modale.addEventListener("click", function (e) { if (e.target === modale) modale.close(); });
  document.getElementById("effacer-dates").addEventListener("click", function () { calModale.effacer(); });
  function ouvrirDates() { if (modale.showModal) modale.showModal(); else document.getElementById("bloc-dispo").scrollIntoView(); }

  /* ---------- Carte de réservation ---------- */
  var zone = document.getElementById("carte-resa");

  function enTeteResa(sousTitre) {
    var h = '<p class="resa-prix">Prix sur demande</p><p class="resa-eur">' + sousTitre + "</p>";
    if (bien.inclus && bien.inclus.length) h += '<p class="note" style="margin:-8px 0 14px">Compris : ' + bien.inclus.map(u.esc).join(", ") + ".</p>";
    return h;
  }

  function htmlCourte() {
    var h = enTeteResa("Court séjour, à partir de " + S.minCourt + " jours");
    h += '<div class="dates"><button type="button" data-dates><small>Arrivée</small>' + (etat.debut ? "<strong>" + u.dateCourte(etat.debut) + "</strong>" : '<span class="vide-date">Ajouter</span>') + "</button>" +
      '<button type="button" data-dates><small>Départ</small>' + (etat.fin ? "<strong>" + u.dateCourte(etat.fin) + "</strong>" : '<span class="vide-date">Ajouter</span>') + "</button></div>";
    h += '<div class="champ-resa"><label for="voy">Voyageurs</label><select id="voy">';
    for (var i = 1; i <= bien.voyageurs; i++) h += '<option value="' + i + '"' + (i === etat.voyageurs ? " selected" : "") + ">" + i + " voyageur" + (i > 1 ? "s" : "") + "</option>";
    h += "</select></div>";
    h += '<div class="champ-resa"><label for="prenom">Votre prénom</label><input id="prenom" autocomplete="given-name" placeholder="Pour personnaliser la demande"></div>';
    h += '<button class="btn btn-principal btn-large" type="button" id="envoyer">' + u.icone("message") + (etat.debut && etat.fin ? "Demander le prix sur WhatsApp" : "Choisir mes dates") + "</button>";
    if (etat.erreur) h += '<p class="erreur" role="alert">' + u.esc(etat.erreur) + "</p>";
    h += '<p class="rassure-mini">Aucun paiement maintenant. Nous vous répondons avec la disponibilité et le prix.</p>';
    return h;
  }

  function htmlLongue() {
    var h = enTeteResa("Long séjour, à partir de " + S.minLong + " mois");
    var libre = !bien.libreLe || bien.libreLe <= u.aujourdhui();
    h += '<p class="dispo ' + (libre ? "oui" : "non") + '" style="margin:0 0 14px">' + u.icone(libre ? "check" : "calendar") + (libre ? "Libre dès maintenant" : "Libre à partir du " + u.dateLongue(bien.libreLe)) + "</p>";
    var min = bien.libreLe && bien.libreLe > u.aujourdhui() ? bien.libreLe : u.aujourdhui();
    h += '<form id="form-longue" novalidate>' +
      '<div class="champ-resa"><label for="l-prenom">Votre prénom</label><input id="l-prenom" autocomplete="given-name" required></div>' +
      '<div class="champ-resa"><label for="l-date">Arrivée souhaitée</label><input id="l-date" type="date" min="' + min + '" value="' + (arriveeLongue >= min ? arriveeLongue : "") + '"></div>' +
      '<div class="champ-resa"><label for="l-duree">Durée</label><select id="l-duree">' + [1, 2, 3, 6, 12].map(function (m) {
        return '<option value="' + m + '"' + (m === etat.mois ? " selected" : "") + ">" + m + " mois" + (m === 12 ? " et plus" : "") + "</option>";
      }).join("") + "</select></div>" +
      '<div class="champ-resa"><label for="l-visite">Visite</label><select id="l-visite"><option>Pas nécessaire</option><option>Sur place à Lomé</option><option>En vidéo sur WhatsApp</option></select></div>' +
      '<button class="btn btn-wa btn-large" type="submit">' + u.icone("message") + "Demander le prix sur WhatsApp</button>" +
      '<p class="erreur" id="l-erreur" role="alert" hidden>Indiquez votre prénom pour envoyer la demande.</p></form>';
    h += '<p class="rassure-mini">Votre demande part sur WhatsApp. Rien n\'est enregistré sur ce site.</p>';
    return h;
  }

  function rendreResa() {
    var h = "";
    if (aCourte && aLongue) {
      h += '<div class="onglets" role="tablist"><button type="button" role="tab" data-offre="courte" aria-selected="' + (etat.offre === "courte") + '">Court séjour</button>' +
        '<button type="button" role="tab" data-offre="longue" aria-selected="' + (etat.offre === "longue") + '">Long séjour</button></div>';
    }
    h += etat.offre === "courte" ? htmlCourte() : htmlLongue();
    zone.innerHTML = h;
    rendreBarre();
  }

  // Les écouteurs sont posés une seule fois sur le conteneur, la carte étant redessinée souvent.
  zone.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.offre) { etat.offre = t.dataset.offre; rendreResa(); return; }
    if (t.hasAttribute("data-dates")) { ouvrirDates(); return; }
    if (t.id === "envoyer") envoyerCourte();
  });
  zone.addEventListener("change", function (e) { if (e.target.id === "voy") etat.voyageurs = +e.target.value; });
  zone.addEventListener("submit", function (e) { e.preventDefault(); envoyerLongue(); });

  // Un vrai lien cliqué passe mieux que window.open (bloqueurs de fenêtres, navigateurs intégrés).
  function ouvrirLien(url) {
    var a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  }

  function envoyerCourte() {
    if (!etat.debut || !etat.fin) {
      etat.erreur = etat.debut ? "Choisissez votre date de départ." : "";
      if (etat.erreur) rendreResa();
      ouvrirDates();
      return;
    }
    var prenom = (document.getElementById("prenom").value || "").trim();
    var texte = "Bonjour" + (prenom ? ", je suis " + prenom : "") + ".\n" +
      "Je souhaite réserver l'" + bien.nom + " (" + bien.type + ") à Adidogomé, en court séjour :\n" +
      "Arrivée : " + u.dateLongue(etat.debut) + "\nDépart : " + u.dateLongue(etat.fin) + " (" + u.nuits(etat.debut, etat.fin) + " nuits)\n" +
      "Voyageurs : " + etat.voyageurs + "\n" +
      "Est-ce disponible, et quel est le prix ?";
    ouvrirLien(u.lienWhatsApp(texte));
  }

  function envoyerLongue() {
    var prenom = document.getElementById("l-prenom").value.trim();
    var err = document.getElementById("l-erreur");
    if (!prenom) { err.hidden = false; document.getElementById("l-prenom").focus(); return; }
    err.hidden = true;
    var date = document.getElementById("l-date").value;
    var duree = document.getElementById("l-duree");
    var texte = "Bonjour, je suis " + prenom + ".\n" +
      "Je suis intéressé(e) par un long séjour dans l'" + bien.nom + " (" + bien.type + ") à Adidogomé.\n" +
      (date ? "Arrivée souhaitée : " + u.dateLongue(date) + "\n" : "") +
      "Durée : " + duree.options[duree.selectedIndex].text + "\n" +
      "Visite : " + document.getElementById("l-visite").value + "\n" +
      "Est-ce disponible, et quel est le prix ?";
    ouvrirLien(u.lienWhatsApp(texte));
  }

  /* ---------- Barre de réservation (téléphone) ---------- */
  function rendreBarre() {
    var barre = document.getElementById("barre-mobile"), info;
    if (etat.offre === "courte" && etat.debut && etat.fin) {
      info = "<strong>Prix sur demande</strong><br>" + u.dateCourte(etat.debut) + " → " + u.dateCourte(etat.fin) + " · " + u.nuits(etat.debut, etat.fin) + " nuits";
    } else {
      info = "<strong>Prix sur demande</strong><br><span class=\"note\">" + (etat.offre === "courte" ? "Court séjour dès " + S.minCourt + " jours" : "Long séjour dès " + S.minLong + " mois") + "</span>";
    }
    barre.innerHTML = '<div class="info">' + info + '</div><button class="btn btn-principal" type="button">' +
      (etat.offre === "courte" ? (etat.debut && etat.fin ? "Demander le prix" : "Choisir les dates") : "Demander le prix") + "</button>";
    barre.querySelector("button").onclick = function () {
      if (etat.offre === "courte" && !(etat.debut && etat.fin)) ouvrirDates();
      else if (etat.offre === "courte") envoyerCourte();
      else document.getElementById("resa").scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }

  /* ---------- Données structurées (activées hors mode démonstration) ---------- */
  if (!S.demo) {
    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "Apartment", name: bien.nom, description: bien.resume,
      floorSize: bien.surface ? { "@type": "QuantitativeValue", value: bien.surface, unitCode: "MTK" } : undefined,
      image: (bien.photos || []).slice(0, 5).map(function (p) { return new URL(p.src, location.href).href; }),
      numberOfRooms: bien.chambres + 1, occupancy: { "@type": "QuantitativeValue", maxValue: bien.voyageurs },
      amenityFeature: bien.equipements.map(function (k) { return { "@type": "LocationFeatureSpecification", name: (u.EQUIPEMENTS[k] || {}).t, value: true }; }),
      address: { "@type": "PostalAddress", addressLocality: S.ville, streetAddress: S.quartier, addressCountry: "TG" }
    });
    document.head.appendChild(ld);
  }

  rendreResa();
})();
