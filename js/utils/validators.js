
// js/utils/validators.js

// Vérifie si l'adresse email est correcte
function emailValide(email) {
  const positionArobase = email.indexOf("@");
  const positionPoint = email.lastIndexOf(".");

  return positionArobase > 0 &&
         positionPoint > positionArobase + 1 &&
         positionPoint < email.length - 1;
}

// Vérifie si le mot de passe est correct
function motDePasseValide(motDePasse) {
  let majusculeTrouvee = false;
  let chiffreTrouve = false;

  for (let i = 0; i < motDePasse.length; i++) {
    const caractere = motDePasse[i];

    if (caractere >= "A" && caractere <= "Z") {
      majusculeTrouvee = true;
    }

    if (caractere >= "0" && caractere <= "9") {
      chiffreTrouve = true;
    }
  }

  return motDePasse.length >= 8 &&
         majusculeTrouvee &&
         chiffreTrouve;
}

// Vérifie les informations d'inscription
export const validerInscription = ({
  prenom, nom, email, motDePasse, confirmation
}) => {
  const erreurs = {};

  if (prenom.trim().length < 2)
    erreurs.prenom = "Au moins 2 caractères.";

  if (nom.trim().length < 2)
    erreurs.nom = "Au moins 2 caractères.";

  if (!emailValide(email.trim()))
    erreurs.email = "Adresse email invalide.";

  if (!motDePasseValide(motDePasse))
    erreurs.motDePasse = "8 caractères min., 1 majuscule, 1 chiffre.";

  if (motDePasse !== confirmation)
    erreurs.confirmation = "Les mots de passe ne correspondent pas.";

  return erreurs;
};

// Vérifie les informations d'un produit
export const validerProduit = ({ nom, categorie, prix, stock, note }) => {
  const erreurs = {};

  if (nom.trim().length < 2)
    erreurs.nom = "Au moins 2 caractères.";

  if (!categorie)
    erreurs.categorie = "Choisissez une catégorie.";

  if (!Number.isInteger(Number(prix)) || Number(prix) <= 0)
    erreurs.prix = "Le prix doit être un entier positif.";

  if (!Number.isInteger(Number(stock)) || Number(stock) < 0)
    erreurs.stock = "Le stock doit être un entier positif ou nul.";

  if (note === "" || !Number.isFinite(Number(note)) ||
      Number(note) < 0 || Number(note) > 5)
    erreurs.note = "La note doit être comprise entre 0 et 5.";

  return erreurs;
};
