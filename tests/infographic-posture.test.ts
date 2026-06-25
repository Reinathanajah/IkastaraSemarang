import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function readProjectFile(...segments: string[]) {
  return readFileSync(path.join(root, ...segments), "utf8");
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
