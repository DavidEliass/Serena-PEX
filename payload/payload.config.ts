import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import sharp from "sharp";

// Collections
import { Users } from "./collections/Users";
import { Customers } from "./collections/Customers";
import { Media } from "./collections/Media";
import { Categories } from "./collections/Categories";
import { Sizes } from "./collections/Sizes";
import { Products } from "./collections/Products";
import { Reviews } from "./collections/Reviews";
import { Orders } from "./collections/Orders";
import { Coupons } from "./collections/Coupons";

// Globals
import { StoreSettings } from "./globals/StoreSettings";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug, // Garante que apenas administradores ('users') acessem /admin
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Customers,
    Media,
    Categories,
    Sizes,
    Products,
    Reviews,
    Orders,
    Coupons,
  ],
  globals: [StoreSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || "",
    },
  }),
  sharp,
});
