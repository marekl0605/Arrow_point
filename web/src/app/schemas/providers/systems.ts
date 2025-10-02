import { z } from 'zod';

// TODO: Add real validations when implemented in the endpoints
const SystemIdSchema = z.number();
const SystemNameSchema = z.string({ required_error: 'Name is required' });
const SystemUriSchema = z.string({ required_error: 'URI is required' });
const SystemDescriptionSchema = z.string({ required_error: 'Description is required' });

export const AddAndUpdateSystemSchema = z.object({
  name: SystemNameSchema,
  uri: SystemUriSchema,
  description: SystemDescriptionSchema.optional(),
});

export const DeleteSystemSchema = z.object({
  id: SystemIdSchema,
});
