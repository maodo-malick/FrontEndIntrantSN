export interface TransfertStockResponseDto {
  id: number;
  quantiteTransferee: number;
  dateTransfert: string | Date;
  statutTransfertEnum: 'EN_ATTENTE' | 'VALIDE' | 'REJETE' | 'TERMINE';
  nomHangarSource?: string;
  nomHangarDestination?: string;
  nomTypeIntrant?: string;
}
