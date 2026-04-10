import { describe, expect, it } from "vitest";
import { deriveAccountEmail } from "./config";

describe("deriveAccountEmail", () => {
	it("produces the correct sub-addressed email for a given base email and account name", () => {
		expect(deriveAccountEmail("user@gmail.com", "general-dev")).toBe(
			"user+aws-general-dev@gmail.com",
		);
	});

	it("handles multi-part domains", () => {
		expect(deriveAccountEmail("me@my-company.co.uk", "staging")).toBe(
			"me+aws-staging@my-company.co.uk",
		);
	});
});
