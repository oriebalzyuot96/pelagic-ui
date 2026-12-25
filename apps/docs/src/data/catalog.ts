// The component catalog: one entry per category page under /components/<slug>/.
import type { CategoryDoc } from './docs/types';
import { forms } from './docs/forms';
import { advancedForms } from './docs/advanced-forms';
import { data } from './docs/data';
import { panels } from './docs/panels';
import { overlays } from './docs/overlays';
import { menus } from './docs/menus';
import { media } from './docs/media';
import { feedback } from './docs/feedback';
import { charts } from './docs/charts';
import { threeD } from './docs/three-d';
import { motion } from './docs/motion';
import { buttons } from './docs/buttons';
import { fields } from './docs/fields';
import { widgets } from './docs/widgets';
import { cards } from './docs/cards';
import { frames } from './docs/frames';
import { backgrounds } from './docs/backgrounds';

export const categories: CategoryDoc[] = [forms, advancedForms, data, panels, overlays, menus, media, feedback, charts, threeD, motion, buttons, fields, widgets, cards, frames, backgrounds];

/** Categories that also have an Arabic page under /ar/components/<slug>/. */
export const arabicCategories = categories.filter((c) => c.ar);

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);

/** Number of components documented with a demo across all category pages. */
export const documentedCount = categories.reduce((n, c) => n + c.entries.length, 0);
