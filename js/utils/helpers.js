
// js/utils/helpers.js

// Prochain identifiant
export const nextId = (liste) =>
  Math.max(0, ...liste.map(({ id }) => id)) + 1;

// Transforme un texte en code
// Exemple : "Téléphonie mobile" devient "telephonie_mobile"
export const slugify = (texte) =>
  texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

// Sécurise les textes avant leur insertion dans le HTML
export const escapeHtml = (texte) =>
  String(texte)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");

// Crée un élément HTML
export const el = (tag, attributs = {}, ...enfants) => {
  const noeud = document.createElement(tag);
  Object.entries(attributs).forEach(([cle, valeur]) => noeud.setAttribute(cle, valeur));
  noeud.append(...enfants);
  return noeud;
};

// Affiche un prix en FCFA
export const formatPrix = (montant) =>
  `${new Intl.NumberFormat("fr-FR").format(montant)} FCFA`;

// Affiche une notification pendant 3 secondes
export const toast = (message, type = "succes") => {
  const notif = el("div", { class: `toast toast--${type}`, role: "status" }, message);
  document.querySelector("#toasts").append(notif);
  setTimeout(() => notif.remove(), 3000);
};
