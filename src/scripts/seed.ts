import mongoose from "mongoose";
import { initialCategories } from "@/data/categories";
import { products as initialProducts } from "@/data/products";
import { initialBusinessSettings } from "@/data/settings";
import { connectToDatabase } from "@/lib/db";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Settings } from "@/models/Settings";
import { loadEnvFiles } from "@/scripts/load-env";

async function runSeed() {
  loadEnvFiles();

  const shouldReset = process.argv.includes("--reset");
  await connectToDatabase();

  let categoriesInserted = 0;
  let categoriesSkipped = 0;
  const categoryIdBySlug = new Map<string, mongoose.Types.ObjectId>();
  const categoryIdByLegacyId = new Map<string, mongoose.Types.ObjectId>();

  for (const cat of initialCategories) {
    const existing = await Category.findOne({ slug: cat.slug });
    if (existing) {
      if (shouldReset) {
        existing.name = cat.name;
        existing.description = cat.description;
        await existing.save();
      }
      categoriesSkipped += 1;
      categoryIdBySlug.set(cat.slug, existing._id as mongoose.Types.ObjectId);
      categoryIdByLegacyId.set(cat.id, existing._id as mongoose.Types.ObjectId);
      continue;
    }

    const created = await Category.create({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
    });
    categoriesInserted += 1;
    categoryIdBySlug.set(cat.slug, created._id as mongoose.Types.ObjectId);
    categoryIdByLegacyId.set(cat.id, created._id as mongoose.Types.ObjectId);
  }

  let productsInserted = 0;
  let productsUpdated = 0;
  let productsSkipped = 0;

  for (const item of initialProducts) {
    const targetCategoryId =
      categoryIdByLegacyId.get(item.categoryId) ??
      categoryIdBySlug.get(
        item.category.toLowerCase().trim().replace(/\s+/g, "-")
      );

    if (!targetCategoryId) {
      console.warn(
        `Skipping product "${item.name}" because its category "${item.category}" could not be resolved.`
      );
      continue;
    }

    const existingProduct = await Product.findOne({ slug: item.slug });
    if (existingProduct) {
      if (shouldReset) {
        existingProduct.name = item.name;
        existingProduct.description = item.description;
        existingProduct.price = item.price;
        existingProduct.categoryId = targetCategoryId;
        existingProduct.image = item.image;
        existingProduct.featured = item.featured;
        existingProduct.isAvailable = item.isAvailable;
        await existingProduct.save();
        productsUpdated += 1;
      } else {
        productsSkipped += 1;
      }
      continue;
    }

    await Product.create({
      name: item.name,
      slug: item.slug,
      description: item.description,
      price: item.price,
      categoryId: targetCategoryId,
      image: item.image,
      featured: item.featured,
      isAvailable: item.isAvailable,
    });
    productsInserted += 1;
  }

  const settingsResult = await Settings.updateOne(
    { key: "primary" },
    {
      $setOnInsert: {
        key: "primary",
        businessName: initialBusinessSettings.shopName,
        email: initialBusinessSettings.email,
        phone: initialBusinessSettings.phone,
        addressLine1: initialBusinessSettings.addressLine1,
        addressLine2: initialBusinessSettings.addressLine2,
        openingHours: initialBusinessSettings.openingHours,
        instagramUrl: initialBusinessSettings.instagramUrl,
        facebookUrl: initialBusinessSettings.facebookUrl,
      },
    },
    { upsert: true }
  );

  const settingsInserted = settingsResult.upsertedCount > 0 ? 1 : 0;

  console.log("Ember & Bean database seed completed:");
  console.log(
    `- Categories: ${categoriesInserted} inserted, ${categoriesSkipped} already present`
  );
  console.log(
    `- Products: ${productsInserted} inserted, ${productsUpdated} updated, ${productsSkipped} preserved`
  );
  console.log(
    `- Settings: ${settingsInserted} inserted (${settingsInserted === 0 ? "already configured" : "initialized"})`
  );
}

runSeed()
  .catch((error) => {
    console.error(
      "Seed failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
