
import { KEYS, lire, ecrire } from "./storage.js";
import { exigerConnexion } from "./auth.js";
import { listerCategories } from "./categories.js";
import { nextId } from "../utils/helpers.js";

// Afficher et rechercher les produits
export const listerProduits = ({ recherche = "", categorie = "" } = {}) =>
  lire(KEYS.PRODUITS).filter(({ nom, categorie: cat }) =>
    nom.toLowerCase().includes(recherche.toLowerCase()) &&
    (categorie === "" || cat === categorie)
  );

// Ajouter un produit
export const creerProduit = (donnees) => {
  exigerConnexion();

  const categories = listerCategories();

  if (categories.length === 0) {
    throw new Error("Impossible : créez d'abord au moins une catégorie.");
  }

  if (!categories.some(({ code }) => code === donnees.categorie)) {
    throw new Error("La catégorie choisie n'existe pas.");
  }

  const produits = lire(KEYS.PRODUITS);
  const produit = { id: nextId(produits), ...donnees };

  ecrire(KEYS.PRODUITS, [...produits, produit]);

  return produit;
};

// Modifier un produit
export const modifierProduit = (id, modifications) => {
  exigerConnexion();

  const produits = lire(KEYS.PRODUITS).map((produit) =>
    produit.id === id
      ? { ...produit, ...modifications, id }
      : produit
  );

  ecrire(KEYS.PRODUITS, produits);
};

// Supprimer un produit
export const supprimerProduit = (id) => {
  exigerConnexion();

  const produits = lire(KEYS.PRODUITS);
  const nouveauxProduits = produits.filter((produit) => produit.id !== id);

  ecrire(KEYS.PRODUITS, nouveauxProduits);
};