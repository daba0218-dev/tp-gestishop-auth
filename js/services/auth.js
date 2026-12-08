
import { KEYS, lire, ecrire, supprimer } from "./storage.js";
import { nextId } from "../utils/helpers.js";

export const getSession = () => lire(KEYS.SESSION, null);

export const estConnecte = () => getSession() !== null;

export const estAdmin = () => getSession()?.role === "admin";

export const exigerConnexion = () => {
  if (!estConnecte()) {
    throw new Error("Action réservée aux utilisateurs connectés.");
  }
};

export const inscrire = ({ prenom, nom, email, motDePasse, role = "user" }) => {
  const users = lire(KEYS.USERS);
  const emailNormalise = email.trim().toLowerCase();

  if (users.some((u) => u.email === emailNormalise)) {
    throw new Error("Un compte existe déjà avec cet email.");
  }

  const roleFinal = role === "admin" && estAdmin() ? "admin" : "user";

  const utilisateur = {
    id: nextId(users),
    prenom: prenom.trim(),
    nom: nom.trim(),
    email: emailNormalise,
    motDePasse: motDePasse,
    role: roleFinal,
    creeLe: new Date().toISOString(),
  };

  ecrire(KEYS.USERS, [...users, utilisateur]);

  return utilisateur;
};

export const connecter = (email, motDePasse) => {
  const users = lire(KEYS.USERS);
  let utilisateurTrouve = null;

  for (let i = 0; i < users.length; i++) {
    if (
      users[i].email === email.trim().toLowerCase() &&
      users[i].motDePasse === motDePasse
    ) {
      utilisateurTrouve = users[i];
      break;
    }
  }

  if (utilisateurTrouve === null) {
    throw new Error("Email ou mot de passe incorrect.");
  }

  const { motDePasse: _mdp, ...session } = utilisateurTrouve;

  ecrire(KEYS.SESSION, session);

  return session;
};

export const deconnecter = () => supprimer(KEYS.SESSION);
