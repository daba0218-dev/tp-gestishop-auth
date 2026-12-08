
import { KEYS, lire } from "../services/storage.js";
import { inscrire } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { escapeHtml, toast } from "../utils/helpers.js";

export const afficherUtilisateurs = (conteneur, session) => {
  if (session?.role !== "admin") {
    location.hash = "#/produits";
    return;
  }

  const afficher = () => {
    const utilisateurs = lire(KEYS.USERS);

    conteneur.innerHTML = `
      <h1>Utilisateurs</h1>
      <p>${utilisateurs.length} comptes ·
        ${utilisateurs.filter((u) => u.role === "admin").length} administrateurs
      </p>

      <div class="grille-categories">
        <section class="carte">
          <h2>Liste des comptes</h2>
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Créé le</th>
              </tr>
            </thead>
            <tbody>
              ${utilisateurs.map(({ motDePasse, ...u }) => `
                <tr>
                  <td>${escapeHtml(u.prenom)} ${escapeHtml(u.nom)}</td>
                  <td>${escapeHtml(u.email)}</td>
                  <td>${u.role === "admin" ? "Administrateur" : "Utilisateur"}</td>
                  <td>${new Date(u.creeLe).toLocaleDateString("fr-FR")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </section>

        <section class="carte">
          <h2>Nouveau compte</h2>

          <form id="form-utilisateur">
            <label>Prénom *</label>
            <input name="prenom" required>
            <p data-erreur="prenom"></p>

            <label>Nom *</label>
            <input name="nom" required>
            <p data-erreur="nom"></p>

            <label>Email *</label>
            <input type="email" name="email" required>
            <p data-erreur="email"></p>

            <label>Mot de passe provisoire *</label>
            <input type="password" name="motDePasse" required>
            <p data-erreur="motDePasse"></p>

            <label>Confirmation du mot de passe *</label>
            <input type="password" name="confirmation" required>
            <p data-erreur="confirmation"></p>

            <label>Rôle *</label>
            <select name="role">
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>

            <button type="submit">Créer le compte</button>
          </form>
        </section>
      </div>
    `;

    const form = conteneur.querySelector("#form-utilisateur");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const donnees = Object.fromEntries(new FormData(form));
      const erreurs = validerInscription(donnees);

      form.querySelectorAll("[data-erreur]").forEach((element) => {
        element.textContent = "";
      });

      Object.entries(erreurs).forEach(([champ, message]) => {
        form.querySelector(`[data-erreur="${champ}"]`).textContent = message;
      });

      if (Object.keys(erreurs).length > 0) return;

      const { confirmation, role, ...compte } = donnees;

      try {
        inscrire({ ...compte, role });
        toast("Compte créé avec succès.");
        afficher();
      } catch (erreur) {
        const erreurEmail = form.querySelector('[data-erreur="email"]');
        erreurEmail.textContent = erreur.message;
      }
    });
  };

  afficher();
};
