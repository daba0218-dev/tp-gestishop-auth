
// js/ui/authView.js

import { inscrire, connecter } from "../services/auth.js";
import { validerInscription } from "../utils/validators.js";
import { toast } from "../utils/helpers.js";

// Afficher les erreurs sous les champs
const afficherErreurs = (form, erreurs) => {
  form.querySelectorAll("[data-erreur]").forEach((p) => {
    p.textContent = "";
  });

  Object.entries(erreurs).forEach(([champ, message]) => {
    form.querySelector(`[data-erreur="${champ}"]`).textContent = message;
  });
};

// Page d'inscription
export const afficherInscription = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte-auth">
      <h1>Créer un compte</h1>
      <p>Inscrivez-vous pour gérer le catalogue GestiShop.</p>

      <form id="form-inscription">
        <label>Prénom</label>
        <input name="prenom" required>
        <p data-erreur="prenom"></p>

        <label>Nom</label>
        <input name="nom" required>
        <p data-erreur="nom"></p>

        <label>Email</label>
        <input type="email" name="email" required>
        <p data-erreur="email"></p>

        <label>Mot de passe</label>
        <input type="password" name="motDePasse" required>
        <p data-erreur="motDePasse"></p>

        <label>Confirmer le mot de passe</label>
        <input type="password" name="confirmation" required>
        <p data-erreur="confirmation"></p>

        <button type="submit">Créer mon compte</button>
      </form>

      <p>Déjà inscrit ? <a href="#/connexion">Se connecter</a></p>
    </section>
  `;

  const form = conteneur.querySelector("#form-inscription");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const donnees = Object.fromEntries(new FormData(form));
    const { confirmation, ...compte } = donnees;

    const erreurs = validerInscription(donnees);
    afficherErreurs(form, erreurs);

    if (Object.keys(erreurs).length > 0) return;

    try {
      inscrire(compte);
      connecter(compte.email, compte.motDePasse);

      toast(`Bienvenue ${compte.prenom} !`);
      location.hash = "#/produits";
    } catch (erreur) {
      afficherErreurs(form, { email: erreur.message });
    }
  });
};

// Page de connexion
export const afficherConnexion = (conteneur) => {
  conteneur.innerHTML = `
    <section class="carte-auth">
      <h1>Connexion</h1>
      <p>Connectez-vous à votre compte GestiShop.</p>

      <form id="form-connexion">
        <label>Email</label>
        <input type="email" name="email" required>

        <label>Mot de passe</label>
        <input type="password" name="motDePasse" required>

        <p data-erreur="email"></p>

        <button type="submit">Se connecter</button>
      </form>

      <p>Pas encore de compte ? <a href="#/inscription">Créer un compte</a></p>
    </section>
  `;

  const form = conteneur.querySelector("#form-connexion");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const donnees = Object.fromEntries(new FormData(form));

    try {
      connecter(donnees.email, donnees.motDePasse);

      toast("Connexion réussie !");
      location.hash = "#/produits";
    } catch (erreur) {
      afficherErreurs(form, { email: erreur.message });
    }
  });
};
