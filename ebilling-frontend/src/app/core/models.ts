export type Fournisseur = 'SONEDE' | 'STEG' | 'TOPNET';
export type StatutFacture = 'IMPAYEE' | 'PAYEE';
export type ModePaiement = 'CARTE' | 'VIREMENT' | 'ESPECES';

export interface Customer {
  id: number;
  nom: string;
  cin: string;
  telephone: string;
  email: string;
}

export interface Facture {
  id: number;
  numero: string;
  fournisseur: Fournisseur;
  montant: number;
  dateEmission: string;
  dateEcheance: string;
  datePaiement: string | null;
  statut: StatutFacture;
  customerId: number;
  customer?: Customer | null;
}

export interface Paiement {
  id: number;
  reference: string;
  factureId: number;
  customerId: number;
  montant: number;
  datePaiement: string;
  mode: ModePaiement;
  statut: 'CONFIRME' | 'REFUSE';
}

export interface Offre {
  id: number;
  code: string;
  libelle: string;
  fournisseur: Fournisseur;
  unite: string;
  prixUnitaire: number;
}

/** Libelle, couleur et icone de chaque fournisseur */
export const FOURNISSEURS: Record<Fournisseur, { nom: string; service: string; icon: string; color: string }> = {
  SONEDE: { nom: 'SONEDE', service: 'Eau', icon: 'droplet', color: '#0ea5e9' },
  STEG: { nom: 'STEG', service: 'Électricité & gaz', icon: 'zap', color: '#f59e0b' },
  TOPNET: { nom: 'TOPNET', service: 'Internet', icon: 'wifi', color: '#8b5cf6' },
};

export const MODES: Record<ModePaiement, { label: string; icon: string; description: string }> = {
  CARTE: { label: 'Carte bancaire', icon: 'card', description: 'Paiement immédiat' },
  VIREMENT: { label: 'Virement', icon: 'bank', description: 'Depuis votre compte' },
  ESPECES: { label: 'Espèces', icon: 'cash', description: 'En agence' },
};

/** Nombre de jours entre aujourd'hui et une date (negatif si passee) */
export function joursRestants(date: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date + 'T00:00:00');
  return Math.round((d.getTime() - today.getTime()) / 86_400_000);
}
