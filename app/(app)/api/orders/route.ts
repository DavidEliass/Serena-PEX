import { NextResponse } from "next/server";
import { getPayload } from "payload";
import { z } from "zod";
import config from "@payload-config";
import { getShippingQuote } from "@/lib/checkout";

const orderItemInputSchema = z.object({
  productId: z.union([z.string(), z.number()]),
  size: z.string().min(1),
  color: z.string().optional(),
  quantity: z.number().int().min(1).max(50),
});

const customerSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  email: z.string().email("E-mail inválido"),
  phone: z.string().min(8, "Telefone obrigatório"),
  cep: z.string().min(8, "CEP obrigatório"),
  street: z.string().min(2, "Rua obrigatória"),
  number: z.string().min(1, "Número obrigatório"),
  complement: z.string().optional().default(""),
  neighborhood: z.string().min(2, "Bairro obrigatório"),
  city: z.string().min(2, "Cidade obrigatória"),
  state: z.string().min(2, "Estado obrigatório"),
});

const createOrderSchema = z.object({
  customer: customerSchema,
  items: z.array(orderItemInputSchema).min(1, "A sacola está vazia."),
  idempotencyKey: z.string().optional(),
});

type VerifiedOrderItem = {
  product: string | number;
  color?: string;
  size?: string | number;
  quantity: number;
  unitPrice: number;
  resolvedSizeId: string | number | null;
};

function formatShippingAddress(
  customer: z.infer<typeof customerSchema>,
): string {
  const complementPart = customer.complement?.trim()
    ? ` - ${customer.complement.trim()}`
    : "";

  return [
    `${customer.street.trim()}, ${customer.number.trim()}${complementPart}`,
    `${customer.neighborhood.trim()} - ${customer.city.trim()}/${customer.state.trim().toUpperCase()}`,
    `CEP: ${customer.cep.trim()}`,
  ].join("\n");
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `#${y}${m}${d}-${randomSuffix}`;
}

function buildItemsFingerprint(
  items: Array<{
    product: string | number;
    size?: string | number;
    color?: string;
    quantity: number;
  }>,
): string {
  return items
    .map(
      (i) =>
        `${String(i.product)}:${String(i.size ?? "")}:${(i.color ?? "").trim().toLowerCase()}:${i.quantity}`,
    )
    .sort()
    .join("|");
}

async function resolveSizeId(
  payload: Awaited<ReturnType<typeof getPayload>>,
  rawSize: string,
): Promise<string | number | null> {
  const trimmed = rawSize.trim();
  if (!trimmed) return null;

  try {
    const byId = await payload.findByID({
      collection: "sizes",
      id: trimmed,
      overrideAccess: true,
    });
    if (byId?.id) return byId.id;
  } catch {
    // Segue buscando por campo textual
  }

  const byField = await payload.find({
    collection: "sizes",
    limit: 1,
    overrideAccess: true,
    where: {
      name: { equals: trimmed },
    },
  });

  return byField.docs[0]?.id ?? null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Preencha todos os dados de entrega corretamente.",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const idempotencyKey =
      req.headers.get("x-idempotency-key")?.trim() ||
      parsed.data.idempotencyKey?.trim() ||
      "";

    const payload = await getPayload({ config });

    const verifiedItems: VerifiedOrderItem[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const productCache = new Map<string, any>();

    let subtotal = 0;

    for (const item of parsed.data.items) {
      const cacheKey = String(item.productId);
      let product = productCache.get(cacheKey);

      if (!product) {
        product = await payload.findByID({
          collection: "products",
          id: item.productId,
          depth: 1,
          overrideAccess: true,
        });
        if (product) {
          productCache.set(cacheKey, product);
        }
      }

      if (!product) {
        return NextResponse.json(
          { error: `Produto não encontrado (${item.productId}).` },
          { status: 404 },
        );
      }

      const unitPrice = Number(product.price ?? 0);
      if (Number.isNaN(unitPrice) || unitPrice <= 0) {
        return NextResponse.json(
          { error: `Preço inválido para o produto ${product.title}.` },
          { status: 400 },
        );
      }

      const resolvedSizeId = await resolveSizeId(payload, item.size);

      // Valida estoque no array `sizes` do produto caso o tamanho esteja cadastrado nele
      if (resolvedSizeId !== null && Array.isArray(product.sizes)) {
        const sizeEntry = product.sizes.find((entry: { size?: unknown }) => {
          const entrySizeId =
            typeof entry.size === "object" && entry.size !== null
              ? (entry.size as { id?: string | number }).id
              : entry.size;
          return String(entrySizeId) === String(resolvedSizeId);
        });

        if (sizeEntry && typeof sizeEntry.stock === "number") {
          if (sizeEntry.stock < item.quantity) {
            return NextResponse.json(
              {
                error: `Estoque insuficiente para ${product.title} (tamanho ${item.size}).`,
              },
              { status: 409 },
            );
          }
        }
      }

      const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      verifiedItems.push({
        product: product.id,
        color: item.color?.trim() || undefined,
        ...(resolvedSizeId !== null ? { size: resolvedSizeId } : {}),
        quantity: item.quantity,
        unitPrice: Number(unitPrice.toFixed(2)),
        resolvedSizeId,
      });
    }

    const shippingQuote = getShippingQuote(parsed.data.customer.cep, subtotal);
    if (!shippingQuote) {
      return NextResponse.json(
        { error: "CEP inválido para cálculo de frete." },
        { status: 400 },
      );
    }

    const shippingPrice = Number(shippingQuote.price.toFixed(2));
    const total = Number((subtotal + shippingPrice).toFixed(2));
    const orderNumber = generateOrderNumber();

    // 1. Verifica idempotencyKey se fornecida
    if (idempotencyKey) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const existingByKey = await (payload as any).find({
        collection: "orders",
        overrideAccess: true,
        limit: 1,
        where: {
          idempotencyKey: { equals: idempotencyKey },
        },
      });

      const existingDoc = existingByKey?.docs?.[0];
      if (existingDoc) {
        return NextResponse.json(
          {
            orderId: existingDoc.id,
            orderNumber: existingDoc.orderNumber ?? orderNumber,
            status: existingDoc.status ?? "pending",
            subtotal,
            shipping: shippingPrice,
            total: existingDoc.total ?? total,
            deduplicated: true,
          },
          { status: 200 },
        );
      }
    }

    // 2. Bloqueia duplicata idêntica nos últimos 60 segundos para o mesmo telefone
    const normalizedPhone = parsed.data.customer.phone.replace(/\D/g, "");
    const currentFingerprint = buildItemsFingerprint(verifiedItems);
    const sixtySecondsAgo = new Date(Date.now() - 60_000).toISOString();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recentOrders = await (payload as any).find({
      collection: "orders",
      overrideAccess: true,
      limit: 10,
      sort: "-createdAt",
      where: {
        and: [
          { createdAt: { greater_than: sixtySecondsAgo } },
          { total: { equals: total } },
        ],
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const duplicateRecent = (recentOrders?.docs ?? []).find((doc: any) => {
      const docPhone = String(doc?.customer?.phone ?? "").replace(/\D/g, "");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const docItems = Array.isArray(doc?.items)
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          doc.items.map((entry: any) => ({
            product:
              typeof entry?.product === "object" && entry?.product !== null
                ? entry.product.id
                : entry?.product,
            size:
              typeof entry?.size === "object" && entry?.size !== null
                ? entry.size.id
                : entry?.size,
            color: entry?.color,
            quantity: Number(entry?.quantity ?? 0),
          }))
        : [];

      return (
        normalizedPhone.length >= 8 &&
        docPhone === normalizedPhone &&
        buildItemsFingerprint(docItems) === currentFingerprint
      );
    });

    if (duplicateRecent) {
      return NextResponse.json(
        {
          orderId: duplicateRecent.id,
          orderNumber: duplicateRecent.orderNumber ?? orderNumber,
          status: duplicateRecent.status ?? "pending",
          subtotal,
          shipping: shippingPrice,
          total: duplicateRecent.total ?? total,
          deduplicated: true,
        },
        { status: 200 },
      );
    }

    const orderItemsPayload = verifiedItems.map(
      ({ resolvedSizeId: _ignored, ...rest }) => rest,
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const createdOrder = await (payload as any).create({
      collection: "orders",
      overrideAccess: true,
      data: {
        orderNumber,
        status: "pending",
        ...(idempotencyKey ? { idempotencyKey } : {}),
        customer: {
          name: parsed.data.customer.name.trim(),
          email: parsed.data.customer.email.trim(),
          phone: parsed.data.customer.phone.trim(),
          shippingAddress: formatShippingAddress(parsed.data.customer),
        },
        items: orderItemsPayload,
        total,
      },
    });

    // 3. Decrementa o estoque por tamanho nos produtos após criar o pedido
    for (const item of verifiedItems) {
      if (item.resolvedSizeId === null) continue;
      const product = productCache.get(String(item.product));
      if (!product || !Array.isArray(product.sizes)) continue;

      let changed = false;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const nextSizes = product.sizes.map((entry: any) => {
        const entrySizeId =
          typeof entry.size === "object" && entry.size !== null
            ? entry.size.id
            : entry.size;

        if (
          String(entrySizeId) === String(item.resolvedSizeId) &&
          typeof entry.stock === "number"
        ) {
          changed = true;
          return {
            ...entry,
            size: entrySizeId,
            stock: Math.max(0, entry.stock - item.quantity),
          };
        }
        return {
          ...entry,
          size: entrySizeId,
        };
      });

      if (changed) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (payload as any).update({
          collection: "products",
          id: product.id,
          overrideAccess: true,
          data: {
            sizes: nextSizes,
          },
        });
        product.sizes = nextSizes;
      }
    }

    return NextResponse.json(
      {
        orderId: createdOrder.id,
        orderNumber: createdOrder.orderNumber ?? orderNumber,
        status: createdOrder.status,
        subtotal,
        shipping: shippingPrice,
        total,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/orders] Error:", error);
    return NextResponse.json(
      { error: "Não foi possível registrar o pedido." },
      { status: 500 },
    );
  }
}
