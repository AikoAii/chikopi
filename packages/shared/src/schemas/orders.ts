import { z } from "zod";
import { ORDER_STATUS } from "../constants.js";

export const orderPreviewItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  variantId: z.coerce.number().int().positive().optional().nullable(),
  quantity: z.coerce.number().int().min(1).max(50),
});

export const orderPreviewInputSchema = z.object({
  items: z.array(orderPreviewItemSchema).min(1, "Minimal 1 item").max(20, "Maksimal 20 baris item"),
});

export const orderSubmitItemSchema = orderPreviewItemSchema.extend({
  itemNotes: z.string().trim().max(200).optional().nullable(),
});

export const orderSubmitInputSchema = z.object({
  customerName: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  customerPhone: z.string().trim().min(9, "Nomor WhatsApp tidak valid").max(24),
  pickupTimePreference: z.string().trim().max(60).optional().nullable(),
  customerNotes: z.string().trim().max(500).optional().nullable(),
  items: z.array(orderSubmitItemSchema).min(1, "Minimal 1 item").max(20, "Maksimal 20 baris item"),
});

export type OrderSubmitInput = z.infer<typeof orderSubmitInputSchema>;

export const orderStatusUpdateSchema = z
  .object({
    status: z.enum(ORDER_STATUS),
    cancelledReason: z.string().trim().max(255).optional().nullable(),
    internalNotes: z.string().trim().max(500).optional().nullable(),
  })
  .refine(
    (data) =>
      data.status !== "cancelled" ||
      (typeof data.cancelledReason === "string" && data.cancelledReason.trim().length >= 5),
    {
      message: "Alasan pembatalan minimal 5 karakter",
      path: ["cancelledReason"],
    },
  );

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;

export const orderNotesUpdateSchema = z.object({
  internalNotes: z.string().trim().max(500).nullable(),
});
