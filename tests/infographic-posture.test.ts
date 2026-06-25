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
