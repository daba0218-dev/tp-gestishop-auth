
import { KEYS, lire, ecrire } from "./storage.js";
import { exigerConnexion } from "./auth.js";
import { nextId, slugify } from "../utils/helpers.js";

// Afficher les catégories
export const listerCategories = () => lire(KEYS.CATEGORIES);

// Compter les produits d'une catégorie
export const compterProduits = (code) =>
  lire(KEYS.PRODUITS).filter((produit) => produit.categorie === code).length;

// Ajouter une catégorie
export const creerCategorie = ({ libelle, description = "" }) => {
  exigerConnexion();

  const categories = listerCategories();
  const code = slugify(libelle);

  if (!code) throw new Error("Le libellé est obligatoire.");

  if (categories.some((categorie) => categorie.code === code)) {
    throw new Error("Cette catégorie existe déjà.");
  }

  const categorie = {
    id: nextId(categories),
    code,
    libelle: libelle.trim(),
    description,
  };

  ecrire(KEYS.CATEGORIES, [...categories, categorie]);

  return categorie;
};

// Modifier une catégorie
export const modifierCategorie = (id, { libelle, description }) => {
  exigerConnexion();

  const categories = listerCategories();

  const nouvelleListe = categories.map((categorie) =>
    categorie.id === id
      ? { ...categorie, libelle: libelle.trim(), description }
      : categorie
  );

  ecrire(KEYS.CATEGORIES, nouvelleListe);
};

// Supprimer une catégorie
export const supprimerCategorie = (id) => {
  exigerConnexion();

  const categories = listerCategories();
  const categorie = categories.find((element) => element.id === id);

  if (!categorie) throw new Error("Catégorie introuvable.");

  const nombreProduits = compterProduits(categorie.code);

  if (nombreProduits > 0) {
    throw new Error(
      `Impossible : ${nombreProduits} produit(s) utilisent cette catégorie.`
    );
  }

  const nouvelleListe = categories.filter((element) => element.id !== id);

  ecrire(KEYS.CATEGORIES, nouvelleListe);
};
