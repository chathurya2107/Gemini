import { COVER_PRESETS } from '../constants/notebookPresets';
import { Notebook } from '../types/notebook';

export function createStarterNotebooks(): Notebook[] {
  const now = Date.now();
  return [
    {
      id: 'starter-organic-chemistry',
      title: 'Organic Chemistry — Unit 2',
      subject: 'Chemistry',
      cover: { ...COVER_PRESETS[1].cover },
      pageSize: 'A4',
      orientation: 'portrait',
      defaultPaperStyle: 'cornell',
      defaultPaperColor: '#FFFFFF',
      createdAt: now - 86400000 * 2,
      updatedAt: now - 3600000 * 3,
      lastOpenedAt: now - 3600000 * 3,
      pages: [
        {
          id: 'chem-page-1',
          paperStyle: 'cornell',
          paperColor: '#FFFFFF',
          cornellCueHtml:
            '<p><b>Functional Groups</b></p><p><br></p><p>What determines reactivity?</p><p><br></p><p>Hydroxyl (-OH) vs Carbonyl (C=O)</p><p><br></p><p><span style="background-color: #FEF08A;">Exam Tip:</span> Know polarity trends!</p>',
          contentHtml:
            '<p><b style="font-size: 20px;">Functional Groups &amp; Polarity</b></p><p>Organic molecules gain their characteristic chemical behavior from specific clusters of atoms called <span style="background-color: #BAE6FD;">functional groups</span>.</p><ul><li><b>Alcohols (-OH):</b> Form hydrogen bonds, raising boiling points significantly compared to alkanes.</li><li><b>Aldehydes &amp; Ketones (C=O):</b> Polar carbonyl bond attracts nucleophiles at the partially positive carbon.</li><li><b>Carboxylic Acids (-COOH):</b> Weak acids capable of resonance stabilization in their conjugate base.</li></ul><table><thead><tr><th>Group</th><th>Formula</th><th>Suffix</th><th>Example</th></tr></thead><tbody><tr><td>Alcohol</td><td>R-OH</td><td>-ol</td><td>Ethanol</td></tr><tr><td>Ketone</td><td>R-CO-R\'</td><td>-one</td><td>Propanone</td></tr><tr><td>Amine</td><td>R-NH₂</td><td>-amine</td><td>Methylamine</td></tr></tbody></table>',
          cornellSummaryHtml:
            '<p><b>Summary:</b> Polar functional groups increase intermolecular forces (H-bonding &amp; dipole-dipole) and create predictable electrophilic/nucleophilic reaction centers.</p>',
          strokes: [],
          elements: [
            {
              id: 'elem-washi-1',
              kind: 'sticker',
              stickerId: 'washi-blue',
              x: 560,
              y: 28,
              width: 160,
              height: 36,
              rotation: -4,
            },
          ],
          showPageNumber: true,
          updatedAt: now - 3600000 * 3,
        },
        {
          id: 'chem-page-2',
          paperStyle: 'grid',
          paperColor: '#F0F7FF',
          contentHtml:
            '<p><b style="font-size: 20px;">Lab Sketch &amp; Titration Notes</b></p><p>Use grid paper for quick mechanism sketches, energy diagrams, and stoichiometry tables.</p>',
          strokes: [
            {
              id: 'stroke-curve-1',
              tool: 'pen',
              color: '#1D4ED8',
              width: 3,
              points: [
                { x: 110, y: 340 },
                { x: 180, y: 340 },
                { x: 240, y: 220 },
                { x: 310, y: 215 },
                { x: 380, y: 390 },
                { x: 470, y: 395 },
              ],
            },
          ],
          elements: [
            {
              id: 'elem-idea-1',
              kind: 'sticker',
              stickerId: 'bulb-idea',
              x: 610,
              y: 190,
              width: 78,
              height: 88,
              rotation: 5,
            },
          ],
          showPageNumber: true,
          updatedAt: now - 3600000 * 3,
        },
      ],
    },
    {
      id: 'starter-literature-journal',
      title: 'World Literature Journal',
      subject: 'Literature',
      cover: { ...COVER_PRESETS[0].cover },
      pageSize: 'A5',
      orientation: 'portrait',
      defaultPaperStyle: 'ruled',
      defaultPaperColor: '#FFFDF6',
      createdAt: now - 86400000 * 5,
      updatedAt: now - 86400000,
      lastOpenedAt: now - 86400000,
      pages: [
        {
          id: 'lit-page-1',
          paperStyle: 'ruled',
          paperColor: '#FFFDF6',
          contentHtml:
            '<p><b style="font-size: 18px;">Motifs in Modernist Fiction</b></p><p>Notice how recurring imagery of <span style="background-color: #FBCFE8;">memory, time, and water</span> bridges internal monologue with the physical city.</p><ol><li>Stream of consciousness compresses hours into single paragraphs.</li><li>Unreliable narrators invite close reading of subtle contradictions.</li><li>Fragmented structure mirrors post-war social change.</li></ol>',
          strokes: [],
          elements: [
            {
              id: 'elem-leaf-1',
              kind: 'sticker',
              stickerId: 'leaf-mint',
              x: 410,
              y: 560,
              width: 84,
              height: 96,
              rotation: -6,
            },
          ],
          showPageNumber: true,
          updatedAt: now - 86400000,
        },
      ],
    },
  ];
}
