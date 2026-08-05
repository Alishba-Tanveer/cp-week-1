import { KeyFn } from "./types.js";

/** Reusable generic groupBy utility. **/

export function groupBy<T>(items: T[], keyFn: KeyFn<T>): Record<string, T[]> {
  return items.reduce((acc: Record<string, T[]>, item: T) => {
    const key = keyFn(item);
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(item);
    return acc;
  }, {});
}

/** Parses CLI flags like --min-posts=5 from process.argv. Rejects non-numeric arguments and exits with code 1.**/

export function parseIntArg(argv: string[], flag: string, fallback: number = 0): number {
  const prefix = `--${flag}=`;
  const foundArg = argv.find((arg) => arg.startsWith(prefix));

  if (!foundArg) {
    return fallback;
  }

  const valueStr = foundArg.slice(prefix.length);
  const parsedValue = Number(valueStr);

  if (valueStr.trim() === "" || Number.isNaN(parsedValue) || !Number.isInteger(parsedValue)) {
    console.error(`Error: Invalid value '${valueStr}' provided for --${flag}. Expected an integer.`);
    process.exit(1);
  }

  return parsedValue;
}