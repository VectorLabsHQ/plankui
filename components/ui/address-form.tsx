"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Input } from "./input";
import { Field } from "./label";
import { NativeSelect } from "./native-select";

export interface Address {
  country: string;
  name: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postcode?: string;
}

export interface AddressCountry {
  code: string;
  name: string;
  /** Label of the town field. */
  city?: string;
  /** Leave out where addresses have no state or province. */
  region?: { label: string; options?: string[]; optional?: boolean };
  /** Leave out where there are no postcodes. */
  postcode?: { label: string; pattern: RegExp; example: string; numeric?: boolean };
  /** Puts the postcode before the town, as most of Europe does. */
  postcodeFirst?: boolean;
}

const states = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
const five = (example: string) => ({ label: "Postcode", pattern: /^\d{5}$/, example, numeric: true });
const four = (example: string) => ({ label: "Postcode", pattern: /^\d{4}$/, example, numeric: true });

/** A starting set. Pass your own `countries` for others. */
export const addressCountries: AddressCountry[] = [
  { code: "AU", name: "Australia", city: "Suburb", region: { label: "State", options: ["ACT", "NSW", "NT", "QLD", "SA", "TAS", "VIC", "WA"] }, postcode: four("2000") },
  { code: "AT", name: "Austria", postcode: four("1010"), postcodeFirst: true },
  { code: "BR", name: "Brazil", region: { label: "State" }, postcode: { label: "CEP", pattern: /^\d{5}-?\d{3}$/, example: "01310-100", numeric: true } },
  { code: "CA", name: "Canada", region: { label: "Province", options: ["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"] }, postcode: { label: "Postal code", pattern: /^[a-z]\d[a-z] ?\d[a-z]\d$/i, example: "K1A 0B1" } },
  { code: "FR", name: "France", postcode: five("75001"), postcodeFirst: true },
  { code: "DE", name: "Germany", postcode: five("10115"), postcodeFirst: true },
  { code: "HK", name: "Hong Kong", city: "District" },
  { code: "IN", name: "India", region: { label: "State" }, postcode: { label: "PIN code", pattern: /^\d{3} ?\d{3}$/, example: "560001", numeric: true } },
  { code: "IE", name: "Ireland", region: { label: "County", optional: true }, postcode: { label: "Eircode", pattern: /^[a-z]\d[\dw] ?[a-z\d]{4}$/i, example: "D02 AF30" } },
  { code: "IT", name: "Italy", region: { label: "Province" }, postcode: five("00118"), postcodeFirst: true },
  { code: "JP", name: "Japan", city: "City or ward", region: { label: "Prefecture" }, postcode: { label: "Postal code", pattern: /^\d{3}-?\d{4}$/, example: "100-0001", numeric: true }, postcodeFirst: true },
  { code: "NL", name: "Netherlands", postcode: { label: "Postcode", pattern: /^\d{4} ?[a-z]{2}$/i, example: "1012 AB" }, postcodeFirst: true },
  { code: "ES", name: "Spain", region: { label: "Province" }, postcode: five("28001"), postcodeFirst: true },
  { code: "CH", name: "Switzerland", postcode: four("8001"), postcodeFirst: true },
  { code: "AE", name: "United Arab Emirates", city: "Area", region: { label: "Emirate", options: ["Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain"] } },
  { code: "GB", name: "United Kingdom", city: "Town or city", region: { label: "County", optional: true }, postcode: { label: "Postcode", pattern: /^[a-z]{1,2}\d[a-z\d]? ?\d[a-z]{2}$/i, example: "SW1A 1AA" } },
  { code: "US", name: "United States", region: { label: "State", options: states }, postcode: { label: "ZIP code", pattern: /^\d{5}(-\d{4})?$/, example: "94103", numeric: true } },
];

export type AddressErrors = Partial<Record<keyof Address, string>>;

/** What is missing or badly written, by field. Empty when the address can be used. Run it on your server too. */
export function checkAddress(a: Address, countries: AddressCountry[] = addressCountries): AddressErrors {
  const at = countries.find((x) => x.code === a.country);
  if (!at) return { country: "Pick a country." };
  const out: AddressErrors = {};
  const lower = (s: string) => (/^(ZIP|PIN|CEP)/.test(s) ? s : s.toLowerCase());
  if (!a.name.trim()) out.name = "Enter a name.";
  if (!a.line1.trim()) out.line1 = "Enter a street and number.";
  if (!a.city.trim()) out.city = `Enter a ${lower(at.city ?? "City")}.`;
  if (at.region && !at.region.optional && !a.region?.trim()) out.region = `Enter a ${lower(at.region.label)}.`;
  if (at.postcode && !at.postcode.pattern.test((a.postcode ?? "").trim())) out.postcode = `Enter a ${lower(at.postcode.label)} like ${at.postcode.example}.`;
  return out;
}

export interface AddressFormProps {
  value: Address;
  onValueChange: (value: Address) => void;
  countries?: AddressCountry[];
  /** Show every error now, for example after a failed submit. Until then a field shows its own once people leave it. */
  showErrors?: boolean;
  /** Tells the browser which saved address to offer. */
  section?: "shipping" | "billing";
  className?: string;
}

/** Address fields that follow the country: its own labels, order and postcode check. */
export function AddressForm({ value, onValueChange, countries = addressCountries, showErrors, section, className }: AddressFormProps) {
  const [left, setLeft] = React.useState<Set<string>>(new Set());
  const at = countries.find((x) => x.code === value.country) ?? countries[0];
  const errors = checkAddress(value, countries);
  const error = (k: keyof Address) => (showErrors || left.has(k) ? errors[k] : undefined);
  const auto = (s: string) => (section ? `${section} ${s}` : s);
  const wire = (k: Exclude<keyof Address, "country">, complete: string) => ({
    value: value[k] ?? "",
    autoComplete: auto(complete),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onValueChange({ ...value, [k]: e.target.value }),
    onBlur: () => setLeft((s) => new Set(s).add(k)),
  });
  const city = <Field key="city" label={at.city ?? "City"} error={error("city")}><Input {...wire("city", "address-level2")} /></Field>;
  const postcode = at.postcode && (
    <Field key="postcode" label={at.postcode.label} error={error("postcode")}>
      <Input {...wire("postcode", "postal-code")} inputMode={at.postcode.numeric && !at.postcode.example.includes("-") ? "numeric" : "text"} placeholder={at.postcode.example} />
    </Field>
  );

  return (
    <div className={cn("@container grid gap-4", className)}>
      <Field label="Country">
        <NativeSelect
          wrapperClassName="w-full"
          autoComplete={auto("country")}
          value={at.code}
          // A state or postcode of one country means nothing in the next.
          onChange={(e) => { setLeft(new Set()); onValueChange({ ...value, country: e.target.value, region: "", postcode: "" }); }}
        >
          {countries.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Full name" error={error("name")}><Input {...wire("name", "name")} /></Field>
      <Field label="Street and number" error={error("line1")}><Input {...wire("line1", "address-line1")} /></Field>
      <Field label="Flat, floor or company (optional)"><Input {...wire("line2", "address-line2")} /></Field>
      <div className="grid gap-4 @sm:grid-cols-2">
        {at.postcodeFirst ? [postcode, city] : [city, postcode]}
        {at.region && (
          <Field label={at.region.optional ? `${at.region.label} (optional)` : at.region.label} error={error("region")}>
            {at.region.options ? (
              <NativeSelect wrapperClassName="w-full" {...wire("region", "address-level1")}>
                <option value="">Select</option>
                {at.region.options.map((o) => <option key={o}>{o}</option>)}
              </NativeSelect>
            ) : <Input {...wire("region", "address-level1")} />}
          </Field>
        )}
      </div>
    </div>
  );
}
