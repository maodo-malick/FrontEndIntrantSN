export interface TypeIntrant {
  id?: number;
  codeIntrant: string;
  libelle: string;
  categorie: CategorieIntrantEnum;
  uniteMesure: string;
  description: string;

}

export enum CategorieIntrantEnum {
  SEMENCE = 'SEMENCE',
  PESTICIDE = 'PESTICIDE',
  HERBICIDE = 'HERBICIDE',
  ENGRAIS= 'ENGRAIS',
  PHYTOSANITAIRE = 'PHYTOSANITAIRE',
  AMENDEMENT ='AMENDEMENT',
}
