import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={String(props.src)} alt={String(props.alt ?? "")} />;
  },
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("@/lib/auth/use-auth-session", () => ({
  useAuthSession: () => ({ wallet: "GTEST123", role: "operator", loading: false }),
}));

vi.mock("@/components/app-workspace-background", () => ({
  AppWorkspaceBackground: () => <div data-testid="background" />,
}));

const { AppShell } = await import("./app-shell");

function renderShell() {
  return renderToStaticMarkup(
    <AppShell>
      <p>Page content</p>
    </AppShell>,
  );
}

describe("AppShell skip link", () => {
  it("renders the skip link as the first focusable element", () => {
    const html = renderShell();
    const firstAnchor = html.match(/<a\b[^>]*>[^<]*/);
    expect(firstAnchor?.[0]).toContain('href="#main-content"');
    expect(firstAnchor?.[0]).toContain("Skip to main content");
  });

  it("is hidden off-screen until focused", () => {
    const html = renderShell();
    const skipLink = html.match(/<a\b[^>]*href="#main-content"[^>]*>/)?.[0] ?? "";
    expect(skipLink).toContain("-translate-y-32");
    expect(skipLink).toContain("focus:translate-y-0");
    expect(skipLink).toContain("z-[9999]");
  });

  it("targets a focusable main landmark that wraps the page content", () => {
    const html = renderShell();
    const main = html.match(/<main\b[^>]*>/)?.[0] ?? "";
    expect(main).toContain('id="main-content"');
    expect(main).toContain('tabindex="-1"');
    expect(html).toMatch(/<main\b[^>]*>.*<p>Page content<\/p>.*<\/main>/s);
  });

  it("has exactly one main-content target", () => {
    expect(renderShell().match(/id="main-content"/g)).toHaveLength(1);
  });
});
