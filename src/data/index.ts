import raw from './pilatesbio-data.json';

export const DATA: any = raw;
export const EX: any[] = DATA.ejercicios;
export const PATS: any[] = DATA.patologias;
export const TAGS: Record<string, string> = DATA.vocabulario_tags;
export const COLORES: { id: string; nombre: string; factor: number; hex: string }[] = DATA.muelles.colores;
export const FREF_DEFAULT: number = DATA.muelles.fuerza_referencia_kgf;
export const ANT: any = DATA.antropometria;

export const EQUIPOS: Record<string, string> = { mat: 'Mat', reformer: 'Reformer', cadillac: 'Cadillac', silla: 'Silla', barrel: 'Barrel / Spine Corrector' };
export const BLOQUES: Record<string, string> = { calentamiento: 'Calentamiento', core: 'Core', fuerza: 'Fuerza', integracion: 'Integración' };
export const NIVELES: Record<number, string> = { 1: 'Básico', 2: 'Intermedio', 3: 'Avanzado' };

export const exById = (id: string) => EX.find((e) => e.id === id);
export const patById = (id: string) => PATS.find((p) => p.id === id);
