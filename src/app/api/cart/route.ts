import { connection, type NextRequest } from "next/server";
import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { requireCustomer } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { serializeProduct } from "@/lib/serializers";
import { objectIdSchema } from "@/lib/validations/product";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";

const addCartItemSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

const updateCartItemSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().min(1).max(99),
});

const removeCartItemSchema = z.object({
  productId: objectIdSchema.optional(),
});

async function buildHydratedCart(userId: string) {
  const cartDoc = await Cart.findOne({ userId }).lean();
  if (!cartDoc || cartDoc.items.length === 0) {
    return [];
  }

  const productIds = cartDoc.items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds } })
    .populate("categoryId", "name slug")
    .lean();

  const productMap = new Map(
    products.map((p) => [String(p._id), serializeProduct(p)])
  );

  return cartDoc.items
    .map((entry) => {
      const id = String(entry.productId);
      const product = productMap.get(id);
      if (!product) return null;
      const subtotal = product.isAvailable ? product.price * entry.quantity : 0;
      return {
        productId: id,
        name: product.name,
        image: product.image,
        category: product.category,
        unitPrice: product.price,
        storedPrice: product.price,
        priceChanged: false,
        quantity: entry.quantity,
        subtotal,
        isAvailable: product.isAvailable,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
}

/**
 * GET /api/cart
 * Returns the authenticated customer's MongoDB cart with live product prices.
 */
export async function GET() {
  await connection();

  const { user, errorResponse } = await requireCustomer();
  if (errorResponse) return errorResponse;

  try {
    await connectToDatabase();
    const items = await buildHydratedCart(user.id);
    return ok({ items }, "Cart retrieved");
  } catch (error) {
    return handleApiError(error, "Unable to retrieve cart.");
  }
}

/**
 * POST /api/cart
 * Adds a product (or increments its quantity) in the customer's MongoDB cart.
 */
export async function POST(request: NextRequest) {
  await connection();

  const { user, errorResponse } = await requireCustomer();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = addCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid cart item.");
    }

    const { productId, quantity } = parsed.data;
    await connectToDatabase();

    const product = await Product.findOne({
      _id: productId,
      isAvailable: true,
    })
      .select("_id")
      .lean();

    if (!product) {
      return fail("Product not found or unavailable.", 404);
    }

    const existingCart = await Cart.findOne({ userId: user.id });
    if (!existingCart) {
      await Cart.create({
        userId: user.id,
        items: [{ productId, quantity }],
      });
    } else {
      const idx = existingCart.items.findIndex(
        (i) => String(i.productId) === productId
      );
      if (idx >= 0) {
        existingCart.items[idx].quantity = Math.min(
          99,
          existingCart.items[idx].quantity + quantity
        );
      } else {
        existingCart.items.push({ productId: product._id, quantity });
      }
      await existingCart.save();
    }

    const items = await buildHydratedCart(user.id);
    return ok({ items }, "Item added to cart");
  } catch (error) {
    return handleApiError(error, "Unable to add item to cart.");
  }
}

/**
 * PATCH /api/cart
 * Updates the quantity of an item in the customer's MongoDB cart.
 */
export async function PATCH(request: NextRequest) {
  await connection();

  const { user, errorResponse } = await requireCustomer();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = updateCartItemSchema.safeParse(body);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid quantity update.");
    }

    const { productId, quantity } = parsed.data;
    await connectToDatabase();

    const cart = await Cart.findOne({ userId: user.id });
    if (!cart) {
      return fail("Cart not found.", 404);
    }

    const item = cart.items.find((i) => String(i.productId) === productId);
    if (!item) {
      return fail("Item not found in cart.", 404);
    }

    item.quantity = quantity;
    await cart.save();

    const items = await buildHydratedCart(user.id);
    return ok({ items }, "Cart updated");
  } catch (error) {
    return handleApiError(error, "Unable to update cart.");
  }
}

/**
 * DELETE /api/cart
 * Removes a specific item (when productId is provided) or clears the entire cart.
 */
export async function DELETE(request: NextRequest) {
  await connection();

  const { user, errorResponse } = await requireCustomer();
  if (errorResponse) return errorResponse;

  try {
    let productId: string | undefined;
    try {
      const body = await request.json();
      const parsed = removeCartItemSchema.safeParse(body);
      if (parsed.success) {
        productId = parsed.data.productId;
      }
    } catch {
      // Empty body clears the whole cart
    }

    await connectToDatabase();

    if (productId) {
      await Cart.updateOne(
        { userId: user.id },
        { $pull: { items: { productId } } }
      );
    } else {
      await Cart.updateOne({ userId: user.id }, { $set: { items: [] } });
    }

    const items = await buildHydratedCart(user.id);
    return ok({ items }, productId ? "Item removed" : "Cart cleared");
  } catch (error) {
    return handleApiError(error, "Unable to update cart.");
  }
}
