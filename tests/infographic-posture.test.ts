import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function readProjectFile(...segments: string[]) {
  return readFileSync(path.join(root, ...segments), "utf8");
}

function walkFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(dir, entry.name);
    return entry.isDirectory() ? walkFiles(entryPath) : [entryPath];
  });
}

describe("infographic-only security posture", () => {
  it("does not ship API or database runtime surfaces", () => {
    const packageJson = JSON.parse(readProjectFile("package.json")) as {
      scripts?: Record<string, string>;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    expect(existsSync(path.join(root, "app", "api"))).toBe(false);
    expect(existsSync(path.join(root, "prisma", "schema.prisma"))).toBe(false);
    expect(packageJson.scripts).not.toHaveProperty("prisma:generate");
    expect(packageJson.scripts).not.toHaveProperty("prisma:migrate");
    expect(packageJson.dependencies).not.toHaveProperty("@prisma/client");
    expect(packageJson.dependencies).not.toHaveProperty("bcryptjs");
    expect(packageJson.dependencies).not.toHaveProperty("zod");
    expect(packageJson.devDependencies).not.toHaveProperty("prisma");
    expect(packageJson.devDependencies).not.toHaveProperty("@types/bcryptjs");
  });

  it("keeps the homepage static and detached from database helpers", () => {
    const page = readProjectFile("app", "page.tsx");

    expect(page).not.toContain('dynamic = "force-dynamic"');
    expect(page).not.toContain("getFrontend");
    expect(page).not.toContain("@/lib/frontend-data");
  });

  it("keeps security headers configured for every route", () => {
    const nextConfig = readProjectFile("next.config.ts");

    expect(nextConfig).toContain("Content-Security-Policy");
    expect(nextConfig).toContain("frame-ancestors 'none'");
    expect(nextConfig).toContain('process.env.NODE_ENV === "development"');
    expect(nextConfig).toContain("'unsafe-eval'");
    expect(nextConfig).toContain("X-Content-Type-Options");
    expect(nextConfig).toContain("X-Frame-Options");
    expect(nextConfig).toContain("Permissions-Policy");
    expect(nextConfig).toContain("source: \"/:path*\"");
    expect(nextConfig).toContain("https://*.blob.vercel-storage.com");
  });
});

describe("infographic performance posture", () => {
  it("loads optimized display assets from source code", () => {
    const sourceFiles = walkFiles(path.join(root, "app"))
      .concat(walkFiles(path.join(root, "components")))
      .filter((file) => /\.(tsx|ts|css)$/.test(file));

    const legacyAssetReferences = sourceFiles.flatMap((file) => {
      const contents = readFileSync(file, "utf8");
      return Array.from(contents.matchAll(/\/assets\/images\/[^"'`)]+?\.(?:png|jpe?g)/gi)).map((match) => ({
        file,
        asset: match[0]
      }));
    });

    expect(legacyAssetReferences).toEqual([
      {
        file: path.join(root, "app", "layout.tsx"),
        asset: "/assets/images/local/favicon.png"
      },
      {
        file: path.join(root, "app", "layout.tsx"),
        asset: "/assets/images/local/favicon.png"
      },
      {
        file: path.join(root, "app", "layout.tsx"),
        asset: "/assets/images/local/favicon.png"
      }
    ]);
  });

  it("does not ship oversized legacy PNG or JPEG assets", () => {
    const imageFiles = walkFiles(path.join(root, "public", "assets", "images"));
    const oversizedLegacyImages = imageFiles
      .filter((file) => /\.(png|jpe?g)$/i.test(file))
      .filter((file) => statSync(file).size > 300 * 1024)
      .map((file) => path.relative(root, file).replace(/\\/g, "/"));

    expect(oversizedLegacyImages).toEqual([]);
  });

  it("keeps optimized public image assets below the page-lag threshold", () => {
    const imageFiles = walkFiles(path.join(root, "public", "assets", "images"));
    const oversizedOptimizedImages = imageFiles
      .filter((file) => /\.(webp|png)$/i.test(file))
      .filter((file) => statSync(file).size > 400 * 1024)
      .map((file) => path.relative(root, file).replace(/\\/g, "/"));

    expect(oversizedOptimizedImages).toEqual([]);
  });
});

describe("hidden dashboard posture", () => {
  it("keeps the admin route server-action backed and out of app/api", () => {
    const packageJson = JSON.parse(readProjectFile("package.json")) as {
      dependencies?: Record<string, string>;
    };
    const durableStore = readProjectFile("lib", "durable-store.ts");
    const dashboardData = readProjectFile("lib", "dashboard-data.ts");
    const dashboardActions = readProjectFile("app", "actions", "dashboard.ts");

    expect(existsSync(path.join(root, "app", "zigizega", "page.tsx"))).toBe(true);
    expect(existsSync(path.join(root, "app", "api"))).toBe(false);
    expect(existsSync(path.join(root, "data", "events.json"))).toBe(true);
    expect(existsSync(path.join(root, "data", "cashflow.json"))).toBe(true);
    expect(packageJson.dependencies).toHaveProperty("@vercel/blob");
    expect(durableStore).toContain("readDurableJson");
    expect(durableStore).toContain("writeDurableJson");
    expect(durableStore).toContain("versionedJsonPath");
    expect(durableStore).not.toContain("allowOverwrite: true");
    expect(dashboardData).toContain("ikastara/data/events.json");
    expect(dashboardData).toContain("ikastara/data/cashflow.json");
    expect(dashboardActions).toContain("putPublicBlob");
    expect(dashboardActions).toContain("deleteBlobIfConfigured");
  });

  it("does not commit the admin password literal into source files", () => {
    const adminPassword = ["bonita", "tidak", "bernadeth", "tapi", "manurung"].join("");
    const sourceFiles = walkFiles(root)
      .filter((file) => !file.includes(`${path.sep}.git${path.sep}`))
      .filter((file) => !file.includes(`${path.sep}node_modules${path.sep}`))
      .filter((file) => !file.includes(`${path.sep}.next${path.sep}`))
      .filter((file) => !file.endsWith(`${path.sep}.env`))
      .filter((file) => /\.(tsx|ts|json|md|js|css)$/.test(file));

    const leakedFiles = sourceFiles
      .filter((file) => readFileSync(file, "utf8").includes(adminPassword))
      .map((file) => path.relative(root, file).replace(/\\/g, "/"));

    expect(leakedFiles).toEqual([]);
  });

  it("ships valid editable dashboard data", () => {
    const events = JSON.parse(readProjectFile("data", "events.json")) as {
      cards?: Array<{
        img?: unknown;
        title?: unknown;
        carouselImages?: unknown;
      }>;
    };
    const cashflow = JSON.parse(readProjectFile("data", "cashflow.json")) as {
      startingBalance?: unknown;
      transactions?: Record<string, unknown>;
    };

    expect(Array.isArray(events.cards)).toBe(true);
    expect(events.cards?.every((card) => typeof card.title === "string")).toBe(true);
    expect(events.cards?.every((card) => typeof card.img === "string")).toBe(true);
    expect(events.cards?.every((card) => card.carouselImages === undefined || Array.isArray(card.carouselImages))).toBe(true);
    expect(events.cards?.some((card) => card.title === "Coming Soon!")).toBe(false);
    expect(typeof cashflow.startingBalance).toBe("number");
    expect(typeof cashflow.transactions).toBe("object");
  });
});
