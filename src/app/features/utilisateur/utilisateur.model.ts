// utilisateur.model.ts

export interface Utilisateur {
  id?: number;
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
  motDePasse?: string;
  role: RoleEnum;
  statut?: StatutEnum;
  matricule: string;
  dateAjout?: string | Date;
  region?: string;
}

export enum RoleEnum {
  // Remplace ces valeurs par celles de ton enum Java
  ADMIN = 'ADMIN',
  GESTIONNAIRE = 'GESTIONNAIRE',
  DISTRIBUTEUR = 'DISTRIBUTEUR',
  DRDR = 'DRDR'
}

export enum StatutEnum {
  ACTIF = 'ACTIF',
  INACTIF = 'INACTIF',
  SUSPENDU = 'SUSPENDU',
}
export enum CampagneStatutEnum {
  CLOTUREE = 'CLOTUREE',
  ACTIVE = 'ACTIVE'
}
