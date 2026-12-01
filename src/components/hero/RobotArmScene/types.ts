/** Une réalisation posée sur le convoyeur */
export interface ConveyorItem {
  key: string;
  href: string;
  title: string;
  /** Libellé du type, déjà traduit : « Projet », « Stage »… */
  kind: string;
  period: string;
  image?: string;
  tags: string[];
}
