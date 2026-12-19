export interface Topic {
  id: string;
  name: string;
  tasks: number;
  color: string;
}

export const topics: Topic[] = [
  { id: 'atmosphere', name: 'Atmosphere', tasks: 8, color: '#6f9fb0' },
  { id: 'biosphere', name: 'Biosphere', tasks: 6, color: '#9bae8d' },
  { id: 'land-surface', name: 'Land Surface', tasks: 6, color: '#b9a76a' },
  { id: 'cryosphere', name: 'Cryosphere', tasks: 5, color: '#83b9c1' },
  { id: 'hydrology', name: 'Hydrology', tasks: 5, color: '#4f9189' },
  { id: 'oceans', name: 'Oceans', tasks: 5, color: '#698db6' },
  { id: 'solid-earth', name: 'Solid Earth', tasks: 5, color: '#a5899d' },
];

export const qualityLevels = [
  { score: '0.0', level: 'S0', title: 'No usable submission', text: 'No submission, or minimum usability requirements are not met.' },
  { score: '0.2', level: 'S1', title: 'Minimum usability', text: 'Readable products, required materials, valid structure, coverage, and numerical values.' },
  { score: '0.4', level: 'S2', title: 'Scientific consistency', text: 'Task-specific scientific meaning, physical relationships, and broad patterns pass.' },
  { score: '0.6', level: 'S3', title: 'Expert-reference quality', text: 'Agreement with the expert product and comparable performance on independent observations.' },
  { score: '0.8', level: 'S4', title: 'Beyond reference', text: 'Independent validation improves over the expert reference by a predefined positive margin.' },
  { score: '1.0', level: 'S5', title: 'Stronger improvement', text: 'An additional validation dimension improves, or the same setting meets a larger margin.' },
];

