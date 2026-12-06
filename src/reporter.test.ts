import { expect, test } from "bun:test";
import { render } from "./reporter.ts";

test("control characters in a file name are printed as ?", () => {
  const file = "x\x1b[2J\x1b]0;pwned\x07\n::error::fake.ts";
  const out = render(
    { entries: [{ name: "API_KEY", status: "local-missing", missingFrom: ["template"], refs: [{ name: "API_KEY", file, line: 1 }] }], template: ".env.example", secretsChecked: false },
    false,
  );
  expect(out).not.toMatch(/[\x00-\x09\x0b-\x1f\x7f]/);
  expect(out).not.toMatch(/^::error::/m);
  expect(out).toContain("x?[2J?]0;pwned??::error::fake.ts:1");
});
