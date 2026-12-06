import { expect, test } from "bun:test";
import pkg from "../package.json" with { type: "json" };

test("--version prints the package version", async () => {
  const proc = Bun.spawn(["bun", "src/cli.ts", "--version"], { stdout: "pipe" });
  expect((await new Response(proc.stdout).text()).trim()).toBe(pkg.version);
  expect(await proc.exited).toBe(0);
});

for (const command of ["audit", "generate-template"]) {
  for (const path of ["./this-folder-does-not-exist", "./package.json"]) {
    test(`${command} rejects invalid directory ${path}`, async () => {
      const args = ["bun", "src/cli.ts", command, "--path", path];
      if (command === "audit") args.push("--skip-secrets");
      const proc = Bun.spawn(args, { stdout: "pipe", stderr: "pipe" });
      const [stdout, stderr, exitCode] = await Promise.all([
        new Response(proc.stdout).text(),
        new Response(proc.stderr).text(),
        proc.exited,
      ]);
      expect(exitCode).toBe(2);
      expect(stdout).toBe("");
      expect(stderr.trim()).toBe(`--path ${path} isn't a folder`);
    });
  }
}
