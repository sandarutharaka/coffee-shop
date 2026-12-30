import { z } from "zod";

export const customerListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce
    .number()
    .int()
    .refine((val) => val === 10 || val === 20 || val === 50, {
      message: "Limit must be 10, 20, or 50.",
    })
    .default(10),
  search: z.string().trim().max(100).optional().default(""),
  sort: z
    .enum(["newest", "oldest", "name-asc", "name-desc"])
    .default("newest"),
  dateFilter: z
    .enum(["all", "today", "7days", "30days"])
    .default("all"),
});

export type CustomerListQuery = z.infer<typeof customerListQuerySchema>;
