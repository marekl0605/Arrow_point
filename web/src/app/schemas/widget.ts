import { z } from 'zod';
import { WIDGET_IDS } from '~/constants/layouts';
import { DOCKVIEW_COMPONENTS, DOCKVIEW_TAB_COMPONENTS } from '~/constants/widgets';

export const WidgetButtonMetaDataSchema = z.object({
  id: z.nativeEnum(WIDGET_IDS),
  component: z.nativeEnum(DOCKVIEW_COMPONENTS),
  tabComponent: z.nativeEnum(DOCKVIEW_TAB_COMPONENTS),
  minimumHeight: z.number().optional(),
  initialHeight: z.number().optional(),
  minimumWidth: z.number().optional(),
  initialWidth: z.number().optional(),
  params: z.object({
    title: z.string(),
  }),
});

export type WidgetButtonMetaData = z.infer<typeof WidgetButtonMetaDataSchema>;
