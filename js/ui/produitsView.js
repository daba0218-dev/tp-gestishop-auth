
import {
  listerProduits,
  creerProduit,
  modifierProduit,
  supprimerProduit,
} from "../services/produits.js";

import { listerCategories } from "../services/categories.js";
import { getSession } from "../services/auth.js";
import { formatPrix, escapeHtml, toast } from "../utils/helpers.js";
import { validerProduit } from "../utils/validators.js";

const libelleDe = (code, categories) => {
  const categorie = categories.find((element) => element.code === code);
  return categorie ? categorie.libelle : code;
};

export const afficherProduits = (conteneur, session) => {
  const categories = listerCategories();
  const peutModifier = Boolean(session);
  const modale = document.querySelector("#modale");

  conteneur.innerHTML = `
    <h1>Catalogue des produits</h1>

    <p>${listerProduits().length} produits · ${categories.length} catégories</p>

    <div class="outils">
      <input type="search" id="recherche" placeholder="Rechercher un produit...">

      <select id="filtre-categorie">
        <option value="">Toutes les catégories</option>
        ${categories.map((categorie) => `
          <option value="${escapeHtml(categorie.code)}">
            ${escapeHtml(categorie.libelle)}
          </option>
        `).join("")}
      </select>

      ${peutModifier ? `
        <button id="btn-nouveau" ${categories.length === 0 ? "disabled" : ""}>
          Nouveau produit
        </button>
      ` : ""}
    </div>

    ${categories.length === 0 ? `
      <p>Aucune catégorie disponible.
        <a href="#/categories">Créer une catégorie</a>
      </p>
    ` : ""}

    <table>
      <thead>
        <tr>
          <th>Produit</th>
          <th>Catégorie</th>
          <th>Prix</th>
          <th>Stock</th>
          <th>Note</th>
          ${peutModifier ? "<th>Actions</th>" : ""}
        </tr>
      </thead>
      <tbody id="liste-produits"></tbody>
    </table>
  `;

  const tbody = conteneur.querySelector("#liste-produits");
  const recherche = conteneur.querySelector("#recherche");
  const filtre = conteneur.querySelector("#filtre-categorie");

  // Afficher les produits dans le tableau
  const afficherListe = () => {
    const produits = listerProduits({
      recherche: recherche.value,
      categorie: filtre.value,
    });

    if (produits.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="${peutModifier ? 6 : 5}">Aucun produit trouvé.</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = produits.map((produit) => `
      <tr>
        <td>${escapeHtml(produit.nom)}</td>
        <td>${escapeHtml(libelleDe(produit.categorie, categories))}</td>
        <td>${formatPrix(produit.prix)}</td>
        <td>${produit.stock === 0 ? "Rupture" : produit.stock}</td>
        <td>★ ${Number(produit.note).toFixed(1)}</td>

        ${peutModifier ? `
          <td>
            <button data-action="modifier" data-id="${produit.id}">
              Modifier
            </button>
            <button data-action="supprimer" data-id="${produit.id}">
              Supprimer
            </button>
          </td>
        ` : ""}
      </tr>
    `).join("");
  };

  recherche.addEventListener("input", afficherListe);
  filtre.addEventListener("change", afficherListe);

  // Ouvrir le formulaire d'ajout ou de modification
  const ouvrirFormulaire = (produit = null) => {
    modale.innerHTML = `
      <h2>${produit ? "Modifier le produit" : "Nouveau produit"}</h2>

      <form id="form-produit">
        <input type="hidden" name="id" value="${produit?.id ?? ""}">

        <label>Nom du produit</label>
        <input name="nom" value="${escapeHtml(produit?.nom ?? "")}" required>
        <p data-erreur="nom"></p>

        <label>Catégorie</label>
        <select name="categorie" required>
          <option value="">Choisir une catégorie</option>
          ${categories.map((categorie) => `
            <option value="${escapeHtml(categorie.code)}"
              ${produit?.categorie === categorie.code ? "selected" : ""}>
              ${escapeHtml(categorie.libelle)}
            </option>
          `).join("")}
        </select>
        <p data-erreur="categorie"></p>

        <label>Prix (FCFA)</label>
        <input type="number" name="prix" min="1"
          value="${produit?.prix ?? ""}" required>
        <p data-erreur="prix"></p>

        <label>Stock</label>
        <input type="number" name="stock" min="0"
          value="${produit?.stock ?? ""}" required>
        <p data-erreur="stock"></p>

        <label>Note (0 à 5)</label>
        <input type="number" name="note" min="0" max="5" step="0.1"
          value="${produit?.note ?? ""}" required>
        <p data-erreur="note"></p>

        <button type="submit">Enregistrer</button>
        <button type="button" id="annuler">Annuler</button>
      </form>
    `;

    modale.showModal();

    const form = modale.querySelector("#form-produit");

    modale.querySelector("#annuler").addEventListener("click", () => {
      modale.close();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const donnees = Object.fromEntries(new FormData(form));
      const { id, ...champs } = donnees;

      const produit = {
        nom: champs.nom.trim(),
        categorie: champs.categorie,
        prix: Number(champs.prix),
        stock: Number(champs.stock),
        note: Number(champs.note),
      };

      const erreurs = validerProduit(produit);

      form.querySelectorAll("[data-erreur]").forEach((element) => {
        element.textContent = "";
      });

      Object.entries(erreurs).forEach(([champ, message]) => {
        form.querySelector(`[data-erreur="${champ}"]`).textContent = message;
      });

      if (Object.keys(erreurs).length > 0) return;

      try {
        if (id) {
          modifierProduit(Number(id), produit);
          toast("Produit modifié.");
        } else {
          creerProduit(produit);
          toast("Produit ajouté.");
        }

        modale.close();
        afficherProduits(document.querySelector("#app"), getSession());
      } catch (erreur) {
        toast(erreur.message, "erreur");
      }
    });
  };

  // Bouton Nouveau produit
  const boutonNouveau = conteneur.querySelector("#btn-nouveau");

  if (boutonNouveau) {
    boutonNouveau.addEventListener("click", () => ouvrirFormulaire());
  }

  // Actions Modifier et Supprimer
  tbody.addEventListener("click", (event) => {
    const bouton = event.target.closest("button[data-action]");
    if (!bouton) return;

    const id = Number(bouton.dataset.id);
    const action = bouton.dataset.action;

    if (action === "modifier") {
      const produit = listerProduits().find((element) => element.id === id);
      if (produit) ouvrirFormulaire(produit);
    }

    if (action === "supprimer") {
      const confirmation = confirm("Voulez-vous vraiment supprimer ce produit ?");

      if (confirmation) {
        try {
          supprimerProduit(id);
          toast("Produit supprimé.");
          afficherProduits(document.querySelector("#app"), getSession());
        } catch (erreur) {
          toast(erreur.message, "erreur");
        }
      }
    }
  });

  afficherListe();
};
