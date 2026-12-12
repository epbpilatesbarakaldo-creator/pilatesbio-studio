// Vídeos y fotos propios de los ejercicios (public/media/ejercicios/<id>.mp4 y <id>.jpg).
// Clips cortos, verticales y sin sonido. Para añadir uno: ver scripts/media_clip.sh y la lista de grabación (data/grabar.json).
export interface Media { tipo: 'video' | 'foto'; src: string; poster?: string }

const v = (id: string): Media => ({ tipo: 'video', src: `media/ejercicios/${id}.mp4`, poster: `media/ejercicios/${id}.jpg` });
const f = (id: string): Media => ({ tipo: 'foto', src: `media/ejercicios/${id}.jpg` });

/** Grabados por la dueña del estudio (diciembre de 2025 y febrero de 2026) */
export const MEDIA: Record<string, Media> = {
  ref_hug_tree: v('ref_hug_tree'),
  ref_shaving: v('ref_shaving'),
  ref_kneeling_arms: v('ref_kneeling_arms'),
  ref_straps_scissors: v('ref_straps_scissors'),
  ref_kneeling_side_arm: v('ref_kneeling_side_arm'),
  ref_mermaid: f('ref_mermaid'),
};

export const mediaDe = (id?: string): Media | undefined => (id ? MEDIA[id] : undefined);
