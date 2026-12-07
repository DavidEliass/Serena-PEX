import { getPayload } from "payload";
import config from "@payload-config";

type PayloadMedia = {
  url?: string | null;
  alt?: string | null;
};

type HeroBannerItem = {
  title?: string | null;
  image?: PayloadMedia | number | null;
};

type StoreSettingsGlobal = {
  heroBanners?: HeroBannerItem[] | null;
};

export async function getHeroBanner() {
  const fallback = {
    src: "/atelier-hero.png",
    alt: "Peças da coleção Serena da Forma Atelier em composição editorial",
  };

  try {
    const payload = await getPayload({ config });

    const settings = (await payload.findGlobal({
      slug: "store-settings" as never,
      depth: 1,
    })) as unknown as StoreSettingsGlobal;

    const firstBanner = settings?.heroBanners?.[0];
    const media = firstBanner?.image;

    if (media && typeof media === "object" && media.url) {
      return {
        src: media.url,
        alt: media.alt || firstBanner?.title || fallback.alt,
      };
    }

    return fallback;
  } catch {
    return fallback;
  }
}
