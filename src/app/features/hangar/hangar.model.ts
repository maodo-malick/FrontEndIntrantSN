import {Utilisateur} from '../utilisateur/utilisateur.model';

export interface Hangar {
  id: number;
  codeHangar: string;
  nomHangar: string;
  capaciteStockage: number;
  region: string;
  departement: string;
  commune: string;
  adresse: string;
  actif: boolean;
  gestionnaire?: Utilisateur | null;
  distributeur?: Utilisateur | null;
}
