import { es } from './es';
import { en } from './en';

export const messages = { es, en };
export type Locale = keyof typeof messages;
export interface SectionProps {
  language: Locale;
}
