export type Screening = {
  id: number;
  patient_id: number;
  ai_status: string;
  ai_stage: string | null;
  ai_confidence: number | null;
  image_quality: string | null;
  retinal_image_valid: boolean | null;
  diagnosis: string | null;
  diagnosis_status: string;
  diagnosis_note: string | null;
  blockchain_status: string;
  image_sha256: string;
  created_at: string;
  ai_patient_message: string | null;
  recommendations: string[];
  simulated_constants: Record<string, string> | null;
  refer_to_doctor: boolean | null;
};

export type Patient = {
  id: number;
  patient_code: string;
  first_name: string;
  last_name: string;
  birth_date: string | null;
  created_at: string;
};

export type BlockchainBlock = {
  index: number;
  hash: string;
  type: string | null;
  summary?: Record<string, unknown>;
  timestamp?: string;
};

export const STAGE_OPTIONS = [
  { value: 'no_dr', label: 'Aucune RD' },
  { value: 'mild', label: 'Légère' },
  { value: 'moderate', label: 'Modérée' },
  { value: 'severe', label: 'Sévère' },
  { value: 'proliferative', label: 'Proliférative' },
] as const;

export const CONSTANTS_LABELS: Record<string, string> = {
  acuite_visuelle: 'Acuité visuelle',
  pression_intraoculaire: 'Pression intraoculaire (PIO)',
  epaisseur_retine: 'Épaisseur de la rétine',
  epaisseur_macula: 'Épaisseur de la macula',
  diametre_vaisseaux: 'Diamètre des vaisseaux',
  rapport_cup_disc: 'Rapport cup/disc',
};