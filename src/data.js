const raw = [
  ['Ama Koffi', 54, 'Type 2', 'Lomé', 3, 0.91],
  ['Yao Mensah', 61, 'Type 2', 'Kpalimé', 1, 0.34],
  ['Afi Dossou', 47, 'Type 1', 'Lomé', 0, 0.06],
  ['Kodjo Agbo', 66, 'Type 2', 'Atakpamé', 4, 0.97],
  ['Esi Adjovi', 39, 'Type 1', 'Aného', 2, 0.62],
  ['Komla Tété', 58, 'Type 2', 'Sokodé', 0, 0.09],
  ['Abla Sena', 52, 'Type 2', 'Tsévié', 1, 0.28],
  ['Mawuli Gbedé', 70, 'Type 2', 'Lomé', 3, 0.88],
]

export const P0 = raw.map((p, i) => {
  const date = new Date()
  date.setDate(date.getDate() - (raw.length - i))
  return {
    id: i + 1, nom: p[0], age: p[1], type: p[2], ville: p[3], stade: p[4], score: p[5],
    statut: 'En attente', date: date.toLocaleDateString('fr-FR'),
  }
})

export const ST = [
  ['Aucune', '#2f9e6e', 'Contrôle annuel'],
  ['Légère', '#6bb33f', 'Contrôle dans 12 mois'],
  ['Modérée', '#e8c12b', 'Voir un médecin sous 3 mois'],
  ['Sévère', '#e8892b', 'Voir un ophtalmologue vite'],
  ['Proliférante', '#d8473c', 'Urgence : centre de référence'],
]
