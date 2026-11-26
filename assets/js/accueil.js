/* Page d'accueil : recherche, liste des logements, quartier, avis. */
(function () {
  var S = window.SITE, B = window.BIENS, u = window.U;
  u.initPage();

  var etat = { filtre: "tous", mode: "courte", arrivee: "", depart: "", voyageurs: 0, emmenagement: "", mois: 1, chambres: 0, cherche: false };
  var grille = document.getElementById("grille-biens");

  /* ---------- Cartes de logements ---------- */
  function carte(b) {
    var badges = '<div class="badges">' +
      (b.offres.indexOf("courte") > -1 ? '<span class="badge">Court séjour</span>' : "") +
      (b.offres.indexOf("longue") > -1 ? '<span class="badge badge-longue">Long séjour</span>' : "") + "</div>";
    var params = [];
    var dispo = "";
    if (etat.cherche && etat.mode === "courte" && etat.arrivee && etat.depart) {
      params.push("arrivee=" + etat.arrivee, "depart=" + etat.depart);
      dispo = '<div class="dispo oui">' + u.icone("check") + "Libre pour " + u.nuits(etat.arrivee, etat.depart) + " jours</div>";
    }
    if (etat.cherche && etat.mode === "courte" && etat.voyageurs) params.push("voyageurs=" + etat.voyageurs);
    if (etat.filtre === "longue" && !(etat.cherche && etat.mode === "longue")) params.push("offre=longue");
    if (etat.cherche && etat.mode === "longue") {
      params.push("offre=longue");
      if (etat.emmenagement) params.push("arrivee=" + etat.emmenagement, "mois=" + etat.mois);
      dispo = '<div class="dispo oui">' + u.icone("check") + "Libre pour " + etat.mois + " mois" + (etat.mois >= 12 ? " et plus" : "") + "</div>";
    }
    var lignePrix = '<p class="prix-ligne"><strong>Prix sur demande</strong> · sur WhatsApp</p>';
    var meta = [b.chambres + " chambre" + (b.chambres > 1 ? "s" : ""), b.etage, b.surface ? b.surface + " m²" : "", b.voyageurs + " pers. max"].filter(Boolean).join(" · ");
    return '<a class="carte-bien" href="appartement.html?id=' + encodeURIComponent(b.id) + (params.length ? "&" + params.join("&") : "") + '">' +
      '<div class="media">' + u.visuel(b, 0, b.nom, 'sizes="(min-width: 1000px) 30vw, (min-width: 640px) 45vw, 100vw"') + badges + "</div>" +
      '<div class="corps"><h3>' + u.esc(b.nom) + '</h3><p class="meta">' + u.esc(meta) + "</p>" + lignePrix + dispo + "</div></a>";
  }

  function afficher() {
    var liste = B.filter(function (b) {
      if (etat.filtre !== "tous" && b.offres.indexOf(etat.filtre) < 0) return false;
      if (!etat.cherche) return true;
      if (etat.mode === "courte") {
        if (b.offres.indexOf("courte") < 0) return false;
        if (etat.voyageurs && b.voyageurs < etat.voyageurs) return false;
        if (etat.arrivee && etat.depart && !u.periodeLibre(b, etat.arrivee, etat.depart)) return false;
      } else {
        if (b.offres.indexOf("longue") < 0) return false;
        if (b.chambres < etat.chambres) return false;
        if (b.libreLe && etat.emmenagement && b.libreLe > etat.emmenagement) return false;
        if (etat.emmenagement && !u.periodeLibre(b, etat.emmenagement, u.ajouterJours(etat.emmenagement, 30 * etat.mois))) return false;
      }
      return true;
    });
    grille.innerHTML = liste.length ? liste.map(carte).join("") :
      '<div class="vide"><h3>Rien de libre pour cette recherche</h3><p>Essayez d\'autres dates, ou écrivez-nous : une place se libère parfois.</p>' +
      '<a class="btn btn-wa" href="' + u.lienWhatsApp("Bonjour, je cherche un logement à Adidogomé" + (etat.arrivee ? " du " + u.dateLongue(etat.arrivee) + " au " + u.dateLongue(etat.depart || etat.arrivee) : "") + ". Avez-vous une disponibilité ?") + '" target="_blank" rel="noopener">' + u.icone("message") + " Demander sur WhatsApp</a></div>";
  }

  function choisirFiltre(f) {
    etat.filtre = f;
    document.querySelectorAll("[data-filtre]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.filtre === f); });
    afficher();
  }
  document.querySelectorAll("[data-filtre]").forEach(function (x) { x.addEventListener("click", function () { choisirFiltre(x.dataset.filtre); }); });
  document.querySelectorAll("[data-filtre-lien]").forEach(function (x) { x.addEventListener("click", function () { choisirFiltre(x.dataset.filtreLien); }); });

  /* ---------- Recherche ---------- */
  var form = document.getElementById("recherche");
  var arr = document.getElementById("r-arrivee"), dep = document.getElementById("r-depart"), emm = document.getElementById("r-emm");
  arr.min = dep.min = emm.min = u.aujourdhui();
  arr.addEventListener("change", function () {
    if (!arr.value) return;
    dep.min = u.ajouterJours(arr.value, S.minCourt);
    if (!dep.value || u.nuits(arr.value, dep.value) < S.minCourt) dep.value = u.ajouterJours(arr.value, Math.max(3, S.minCourt));
  });
  form.querySelectorAll("[data-mode]").forEach(function (o) {
    o.addEventListener("click", function () {
      etat.mode = o.dataset.mode;
      form.querySelectorAll("[data-mode]").forEach(function (x) { x.setAttribute("aria-selected", x === o); });
      form.querySelectorAll("[data-champs]").forEach(function (c) { c.hidden = c.dataset.champs !== etat.mode; });
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    etat.cherche = true;
    var resume = document.getElementById("resume-recherche");
    if (etat.mode === "courte") {
      etat.arrivee = arr.value; etat.depart = dep.value;
      if (etat.arrivee && etat.depart && u.nuits(etat.arrivee, etat.depart) < S.minCourt) { etat.depart = u.ajouterJours(etat.arrivee, S.minCourt); dep.value = etat.depart; }
      etat.voyageurs = +document.getElementById("r-voy").value;
      resume.textContent = etat.arrivee && etat.depart
        ? "Logements libres du " + u.dateLongue(etat.arrivee) + " au " + u.dateLongue(etat.depart) + ", pour " + etat.voyageurs + " voyageur" + (etat.voyageurs > 1 ? "s" : "") + "."
        : "Logements pour " + etat.voyageurs + " voyageur" + (etat.voyageurs > 1 ? "s" : "") + ". Ajoutez vos dates pour voir ce qui est libre.";
      choisirFiltre("courte");
    } else {
      etat.emmenagement = emm.value; etat.mois = +document.getElementById("r-duree").value; etat.chambres = +document.getElementById("r-ch").value;
      resume.textContent = "Long séjour de " + etat.mois + " mois" + (etat.mois >= 12 ? " et plus" : "") + (etat.emmenagement ? ", arrivée le " + u.dateLongue(etat.emmenagement) : "") + ".";
      choisirFiltre("longue");
    }
    document.getElementById("logements").scrollIntoView();
  });

  /* ---------- L'immeuble : mosaïque de photos et étages ---------- */
  function trouver(id) { return B.filter(function (b) { return b.id === id; })[0]; }
  document.getElementById("mosaique").innerHTML = S.mosaique.map(function (m, i) {
    var b = trouver(m[0]); if (!b || !b.photos[m[1]]) return "";
    return "<figure>" + u.visuel(b, m[1], m[2], i ? 'sizes="(min-width: 900px) 25vw, 50vw"' : 'sizes="(min-width: 900px) 50vw, 100vw"') + "<figcaption>" + u.esc(m[2]) + "</figcaption></figure>";
  }).join("");
  // Du dernier étage au rez-de-chaussée, comme sur la façade.
  var ordre = ["3e étage", "2e étage", "1er étage", "Rez-de-chaussée"];
  document.getElementById("etages").innerHTML = B.slice().sort(function (a, b) { return ordre.indexOf(a.etage) - ordre.indexOf(b.etage); }).map(function (b) {
    return '<li><span class="niv">' + u.esc(b.etage) + '</span><a href="appartement.html?id=' + encodeURIComponent(b.id) + '">' + u.esc(b.nom) + '</a><span class="ty">' + u.esc(b.chambres + " chambre" + (b.chambres > 1 ? "s" : "") + " · " + b.voyageurs + " pers.") + "</span></li>";
  }).join("");

  /* ---------- Quartier ---------- */
  document.getElementById("reperes").innerHTML = S.reperes.map(function (r) {
    return "<li>" + u.icone(r.icone) + "<div>" + u.esc(r.nom) + "</div><span>" + u.icone("voiture") + u.esc(u.trajet(r.lat, r.lon)) + "</span></li>";
  }).join("");
  var im = S.immeuble;
  document.getElementById("lien-itineraire").href = "https://www.google.com/maps/dir/?api=1&destination=" + im.lat + "," + im.lon;
  // La carte n'est chargée qu'à la demande : page plus légère sur une connexion lente.
  document.getElementById("btn-carte").addEventListener("click", function () {
    var d = 0.012;
    var bbox = [im.lon - d * 1.6, im.lat - d, im.lon + d * 1.6, im.lat + d].join(",");
    document.getElementById("carte-geo").innerHTML = '<iframe title="Carte : position de l\'immeuble à Adidogomé" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=' + bbox + '&layer=mapnik&marker=' + im.lat + "," + im.lon + '"></iframe>';
  });

  /* ---------- Avis (uniquement des avis réels) ---------- */
  var zone = document.getElementById("zone-avis");
  if (S.avis.length) {
    zone.innerHTML = '<div class="avis-grille">' + S.avis.map(function (a) {
      return '<figure class="avis"><div class="etoiles" aria-label="' + a.note + ' sur 5">' + new Array(a.note + 1).join(u.icone("star")) + "</div><blockquote>" + u.esc(a.texte) + "</blockquote><figcaption><strong>" + u.esc(a.prenom) + "</strong>, " + u.esc(a.date) + "</figcaption></figure>";
    }).join("") + "</div>";
  } else {
    zone.innerHTML = '<div class="avis-vide"><div><h3>Nos premiers avis arrivent</h3><p>Nous publions uniquement les avis de vrais voyageurs, avec leur accord. En attendant, posez-nous toutes vos questions et demandez une visite en vidéo du logement.</p></div>' +
      '<a class="btn btn-contour" href="' + u.lienWhatsApp("Bonjour, est-il possible de voir un logement en vidéo sur WhatsApp ?") + '" target="_blank" rel="noopener">' + u.icone("video") + " Demander une visite vidéo</a></div>";
  }

  /* ---------- Textes issus des réglages ---------- */
  document.querySelectorAll("[data-acompte]").forEach(function (e) { e.textContent = S.acomptePourcent; });
  document.querySelectorAll("[data-heure-arrivee]").forEach(function (e) { e.textContent = S.arrivee; });
  document.querySelectorAll("[data-heure-depart]").forEach(function (e) { e.textContent = S.depart; });
  document.getElementById("pied-biens").innerHTML = B.map(function (b) { return '<li><a href="appartement.html?id=' + encodeURIComponent(b.id) + '">' + u.esc(b.nom) + "</a></li>"; }).join("");

  /* ---------- Données structurées pour Google ---------- */
  var ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "LodgingBusiness", name: S.nom, description: S.accroche,
    telephone: S.telephoneAffiche, email: S.email,
    address: { "@type": "PostalAddress", addressLocality: S.ville, addressRegion: "Maritime", addressCountry: "TG", streetAddress: S.quartier },
    geo: { "@type": "GeoCoordinates", latitude: S.immeuble.lat, longitude: S.immeuble.lon },
    checkinTime: S.arrivee.replace("h", ":"), checkoutTime: S.depart.replace("h", ":")
  });
  if (!S.demo) document.head.appendChild(ld);

  afficher();
})();
