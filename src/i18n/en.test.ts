import { beforeAll, describe, expect, it } from "vitest";
import i18next from "i18next";
import en from "./en.json";
import ja from "./ja.json";
import { Card } from "../utils/Card";
import { CardParam } from "../utils/CardParam";

const EFFECT_CARDS = [
    Card.Red1,
    Card.Red2,
    Card.Blue1,
    Card.Blue2,
    Card.Green1,
    Card.Green2,
    Card.Rainbow1,
] as const;

describe("English translation quality and layout bounds", () => {
    beforeAll(async () => {
        await i18next.init({
            lng: "en",
            fallbackLng: "en",
            resources: { en: { translation: en } },
            interpolation: { escapeValue: false },
        });
    });

    it("matches all translation keys in ja.json", () => {
        expect(Object.keys(en).sort()).toEqual(Object.keys(ja).sort());
    });

    it("spells the game title correctly and uses proper grammar in rules", () => {
        expect(en.rule_description_1).toContain("Chromatic Clans");
        expect(en.rule_description_1).not.toContain("Cromatic");
        expect(en.rule_description_1).not.toMatch(/\ba 11-card\b/);
    });

    it("has proper spacing after punctuation and no dangling hyphen splits", () => {
        for (const [key, value] of Object.entries(en)) {
            expect(value, `${key} has missing space after comma`).not.toMatch(/,[^\s]/);
            expect(value, `${key} ends with a dangling hyphen`).not.toMatch(/-$/);
        }
    });

    it("keeps rule lines concise enough to fit inside the RuleElement panel", () => {
        const ruleEntries = Object.entries(en).filter(([key]) =>
            key.startsWith("rule_description_")
        );
        expect(ruleEntries.length).toBe(8);
        for (const [key, value] of ruleEntries) {
            expect(value.length, `${key} is too long: "${value}"`).toBeLessThanOrEqual(75);
        }
    });

    it("resolves all card effect descriptions and names within CardElement bounds", () => {
        for (const card of EFFECT_CARDS) {
            const [line1, line2] = CardParam.getDescriptions(card);
            expect(line1.trim().length, `card ${card} line 1 empty`).toBeGreaterThan(0);
            expect(line2.trim().length, `card ${card} line 2 empty`).toBeGreaterThan(0);
            expect(line1.length, `card ${card} line 1 overflows: "${line1}"`).toBeLessThanOrEqual(22);
            expect(line2.length, `card ${card} line 2 overflows: "${line2}"`).toBeLessThanOrEqual(22);
        }

        for (const card of Object.values(Card)) {
            const name = CardParam.getCardName(card);
            expect(name.trim().length, `card ${card} name empty`).toBeGreaterThan(0);
            expect(name).not.toContain("_name");
        }
    });
});
