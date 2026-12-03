import z from "zod";

export const INFINITE_SCROLLING_PAGINATION_RESULTS = 24;
export const CarrierSubscriptionValidator = z.object({
    carrierId: z.string(),
})

export type SubscriptionToCarrierPayload = z.infer<typeof CarrierSubscriptionValidator>;