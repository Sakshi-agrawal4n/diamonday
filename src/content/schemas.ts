import { z } from 'zod';
export const schemas = {
  pages: {
    home: z.object({
      "categories": z.array(z.object({
        "label": z.string(),
        "image": z.string(),
        "id": z.string()
      })),
      "newArrivals": z.array(z.object({
        "name": z.string(),
        "price": z.string(),
        "originalPrice": z.string().optional(),
        "image": z.string(),
        "badge": z.string(),
        "category": z.string(),
        "id": z.string()
      })),
      "bestSellers": z.array(z.object({
        "name": z.string(),
        "price": z.string(),
        "originalPrice": z.string().optional(),
        "image": z.string(),
        "badge": z.string(),
        "category": z.string(),
        "id": z.string()
      })),
      "moods": z.array(z.object({
        "label": z.string(),
        "tagline": z.string(),
        "image": z.string(),
        "id": z.string()
      })),
      "galleryImages": z.array(z.object({
        "src": z.string(),
        "id": z.string()
      }))
    }),
    seven_moods: z.object({
      "MOODS": z.array(z.object({
        "slug": z.string(),
        "label": z.string(),
        "tagline": z.string(),
        "description": z.string(),
        "id": z.string()
      }))
    }),
    product_detail: z.object({
      "breadcrumbHome": z.string(),
      "notFoundTitle": z.string(),
      "notFoundCta": z.string(),
      "youMayAlsoLike": z.string(),
      "addToCart": z.string(),
      "trustBadges": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "sub": z.string()
      })),
      "accordions": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "body": z.string()
      })),
      "shippingNote": z.string(),
      "certNote": z.string()
    }),
    cart: z.object({
      "pageTitle": z.string(),
      "emptyTitle": z.string(),
      "emptySubtitle": z.string(),
      "emptyCta": z.string(),
      "continueShopping": z.string(),
      "orderSummaryTitle": z.string(),
      "subtotalLabel": z.string(),
      "shippingLabel": z.string(),
      "shippingFree": z.string(),
      "gstLabel": z.string(),
      "totalLabel": z.string(),
      "checkoutCta": z.string(),
      "secureNote": z.string()
    }),
    auth: z.object({
      "loginEyebrow": z.string(),
      "loginTitle": z.string(),
      "signupEyebrow": z.string(),
      "signupTitle": z.string()
    }),
    account: z.object({
      "pageEyebrow": z.string(),
      "profileTab": z.string(),
      "ordersTab": z.string(),
      "addressesTab": z.string(),
      "wishlistTab": z.string(),
      "signOutLabel": z.string(),
      "profileHeading": z.string(),
      "ordersHeading": z.string(),
      "addressesHeading": z.string(),
      "wishlistHeading": z.string(),
      "ordersEmpty": z.string(),
      "ordersEmptySub": z.string(),
      "addressesEmpty": z.string(),
      "addressesEmptySub": z.string(),
      "wishlistEmpty": z.string(),
      "wishlistEmptySub": z.string(),
      "addAddressLabel": z.string(),
      "saveAddressLabel": z.string(),
      "cancelLabel": z.string(),
      "defaultBadge": z.string(),
      "removeLabel": z.string()
    }),
    admin: z.object({
      "brandLabel": z.string(),
      "panelTitle": z.string(),
      "accessDeniedTitle": z.string(),
      "accessDeniedSub": z.string(),
      "pricingFormulaLabel": z.string(),
      "pricingFormulaText": z.string()
    }),
    checkout: z.object({
      "title": z.string(),
      "steps": z.array(z.string()),
      "deliveryTitle": z.string(),
      "reviewTitle": z.string(),
      "paymentTitle": z.string(),
      "couponPlaceholder": z.string(),
      "couponApply": z.string(),
      "couponRemove": z.string(),
      "placeOrderBtn": z.string(),
      "continueBtn": z.string(),
      "backBtn": z.string(),
      "emptyCart": z.string(),
      "emptyCartSub": z.string(),
      "shopNow": z.string(),
      "freeShipping": z.string(),
      "freeShippingThreshold": z.string(),
      "securePayment": z.string(),
      "securePaymentSub": z.string(),
      "easyReturns": z.string(),
      "easyReturnsSub": z.string(),
      "orderSummaryTitle": z.string(),
      "subtotalLabel": z.string(),
      "shippingLabel": z.string(),
      "gstLabel": z.string(),
      "discountLabel": z.string(),
      "totalLabel": z.string(),
      "freeShippingBadge": z.string(),
      "notesPlaceholder": z.string(),
      "notesLabel": z.string(),
      "guestEmailLabel": z.string(),
      "guestEmailPlaceholder": z.string()
    }),
    order_confirmation: z.object({
      "title": z.string(),
      "subtitle": z.string(),
      "orderNumberLabel": z.string(),
      "whatNextTitle": z.string(),
      "step1": z.string(),
      "step2": z.string(),
      "step3": z.string(),
      "step4": z.string(),
      "trackOrderBtn": z.string(),
      "continueShopping": z.string(),
      "orderSummaryTitle": z.string(),
      "deliveryTitle": z.string(),
      "paymentTitle": z.string(),
      "paidLabel": z.string(),
      "paymentIdLabel": z.string()
    }),
    about: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "mission": z.object({
        "title": z.string(),
        "body": z.array(z.object({
          "id": z.string(),
          "text": z.string()
        }))
      }),
      "pillars": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "body": z.string()
      })),
      "pillarsTitle": z.string(),
      "teamTitle": z.string(),
      "teamBody": z.string(),
      "ctaTitle": z.string(),
      "ctaBody": z.string(),
      "ctaBtn": z.string()
    }),
    contact: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "formTitle": z.string(),
      "formSubtitle": z.string(),
      "successTitle": z.string(),
      "successBody": z.string(),
      "topicOptions": z.array(z.string()),
      "details": z.array(z.object({
        "id": z.string(),
        "label": z.string(),
        "value": z.string()
      }))
    }),
    faq: z.object({
      "hero": z.object({
        "eyebrow": z.string(),
        "title": z.string(),
        "subtitle": z.string()
      }),
      "categories": z.array(z.object({
        "id": z.string(),
        "title": z.string(),
        "items": z.array(z.object({
          "id": z.string(),
          "question": z.string(),
          "answer": z.string()
        }))
      })),
      "ctaTitle": z.string(),
      "ctaBody": z.string(),
      "ctaBtn": z.string()
    })
  }
};
export type Schemas = typeof schemas;