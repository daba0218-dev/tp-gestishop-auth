
import {
  listerCategories,
  compterProduits,
  creerCategorie,
  modifierCategorie,
  supprimerCategorie,
} from "../services/categories.js";

import { slugify, escapeHtml, toast } from "../utils/helpers.js";

export const afficherCategories = (conteneur, session) => {
  const peutModifier = Boolean(session);

  const afficher = () => {
    const categories = listerCategories();

    conteneur.innerHTML = `
      <h1>Catégories</h1>
      <p>${categories.length} catégories</p>

      <div class="grille-categories">
        <section class="carte">
          <table>
            <thead>
              <tr>
                <th>Libellé</th>
                <th>Code</th>
                <th>Produits</th>
                ${peutModifier ? "<th>Actions</th>" : ""}
              </tr>
            </thead>
            <tbody>
              ${categories.map((categorie) => `
                <tr>
                  <td>${escapeHtml(categorie.libelle)}</td>
                  <td>${escapeHtml(categorie.code)}</td>
                  <td>${compterProduits(categorie.code)}</td>
                  ${peutModifier ? `
                    <td>
                      <button data-action="modifier" data-id="${categorie.id}">
                        Modifier
                      </button>
                      <button data-action="supprimer" data-id="${categorie.id}">
                        Supprimer
                      </button>
                    </td>
                  ` : ""}
                </tr>
              `).join("")}
            </tbody>
          </table>
          ${categories.length === 0 ? "<p>Aucune catégorie disponible.</p>" : ""}
        </section>

        ${peutModifier ? `
          <section class="carte">
            <h2 id="titre-formulaire">Nouvelle catégorie</h2>

            <form id="form-categorie">
              <input type="hidden" name="id">

              <label>Libellé *</label>
              <input name="libelle" id="libelle" required minlength="2">

              <p>Code : <strong id="code-apercu"></strong></p>

              <label>Description</label>
              <textarea name="description" rows="3"></textarea>

              <button type="submit">Enregistrer</button>
              <button type="reset" id="annuler-categorie">Annuler</button>
            </form>
          </section>
        ` : ""}
      </div>
    `;

    if (!peutModifier) return;

    const form = conteneur.querySelector("#form-categorie");
    const champLibelle = form.querySelector("#libelle");
    const apercu = form.querySelector("#code-apercu");

    champLibelle.addEventListener("input", () => {
      apercu.textContent = slugify(champLibelle.value);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const donnees = Object.fromEntries(new FormData(form));
      const id = donnees.id;

      if (donnees.libelle.trim().length < 2) {
        toast("Le libellé doit contenir au moins 2 caractères.", "erreur");
        return;
      }

      try {
        if (id) {
          modifierCategorie(Number(id), {
            libelle: donnees.libelle,
            description: donnees.description,
          });
          toast("Catégorie modifiée.");
        } else {
          creerCategorie({
            libelle: donnees.libelle,
            description: donnees.description,
          });
          toast("Catégorie ajoutée.");
        }

        afficher();
      } catch (erreur) {
        toast(erreur.message, "erreur");
      }
    });

    form.querySelector("#annuler-categorie").addEventListener("click", () => {
      form.reset();
      form.querySelector('[name="id"]').value = "";
      apercu.textContent = "";
      conteneur.querySelector("#titre-formulaire").textContent = "Nouvelle catégorie";
    });

    conteneur.querySelector("tbody").addEventListener("click", (event) => {
      const bouton = event.target.closest("button[data-action]");
      if (!bouton) return;

      const id = Number(bouton.dataset.id);
      const categorie = listerCategories().find((element) => element.id === id);

      if (bouton.dataset.action === "modifier" && categorie) {
        form.querySelector('[name="id"]').value = categorie.id;
        champLibelle.value = categorie.libelle;
        form.querySelector('[name="description"]').value = categorie.description;
        form.querySelector("#code-apercu").textContent = categorie.code;
        conteneur.querySelector("#titre-formulaire").textContent = "Modifier la catégorie";
      }

      if (bouton.dataset.action === "supprimer" && categorie) {
        if (!confirm(`Supprimer la catégorie « ${categorie.libelle} » ?`)) return;

        try {
          supprimerCategorie(id);
          toast("Catégorie supprimée.");
          afficher();
        } catch (erreur) {
          toast(erreur.message, "erreur");
        }
      }
    });
  };

  afficher();
};
