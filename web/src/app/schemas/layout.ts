import { z } from 'zod';
import { isSerializedDockview } from '~/lib/assertions/layout';

export const LayoutIDSchema = z.string({ required_error: 'ID is required.' });

export const LayoutTitleSchema = z
  .string({ required_error: 'Title is required.' })
  .min(3, { message: 'Min 3 characters.' })
  .max(15, { message: 'Max 15 characters.' });

export const DockviewLayoutSchema = z
  .string({ required_error: 'Layout is required.' })
  .refine((data) => isSerializedDockview(JSON.parse(data)), { message: 'Invalid layout received' });

export const SelectLayoutSchema = z.object({
  title: LayoutTitleSchema,
});

export const AddLayoutSchema = z.object({
  title: LayoutTitleSchema.optional(),
  dockviewLayout: DockviewLayoutSchema,
});

export const UpdateLayoutSchema = z.object({
  id: LayoutIDSchema,
  title: LayoutTitleSchema.optional(),
  dockviewLayout: DockviewLayoutSchema.optional(),
});

export const DeleteLayoutSchema = SelectLayoutSchema;

export type SelectLayout = z.infer<typeof SelectLayoutSchema>;
export type AddLayout = z.infer<typeof AddLayoutSchema>;
export type UpdateLayout = z.infer<typeof UpdateLayoutSchema>;
export type DeleteLayout = z.infer<typeof DeleteLayoutSchema>;
