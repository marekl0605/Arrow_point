import type { WidgetButtonMetaData } from '~/schemas/widget';

export interface WidgetButton {
  title: string;
  icon: string;
  meta: WidgetButtonMetaData;
}
