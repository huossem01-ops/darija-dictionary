import { readFileSync } from "node:fs";
import { join } from "node:path";

export type WordSource = "arabic" | "french" | "amazigh";

export type DictionaryEntry = {
  id: string;
  darija: string;
  source: WordSource;
  sourceText: string;
  chinese: string;
  tags: string[];
  tifinagh?: string;
  note?: string;
};

const sourceValues = new Set<WordSource>(["arabic", "french", "amazigh"]);

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const nextCharacter = line[index + 1];

    if (character === '"' && nextCharacter === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (character === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (character === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += character;
  }

  cells.push(current.trim());
  return cells;
}

function createEntry(row: Record<string, string>, index: number): DictionaryEntry | null {
  const darija = row.darija?.trim();
  const source = row.source?.trim() as WordSource;
  const chinese = row.chinese?.trim();

  if (!darija || !source || !chinese) {
    return null;
  }

  if (!sourceValues.has(source)) {
    throw new Error(`words.csv 第 ${index + 2} 行 source 必须是 arabic、french 或 amazigh`);
  }

  return {
    id: row.id?.trim() || `${darija}-${index}`,
    darija,
    source,
    sourceText: row.sourceText?.trim() || "",
    chinese,
    tags: row.tags
      ? row.tags
          .split(";")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [],
    tifinagh: row.tifinagh?.trim() || undefined,
    note: row.note?.trim() || undefined,
  };
}

export function getDictionaryEntries(): DictionaryEntry[] {
  const csvPath = join(process.cwd(), "data", "words.csv");
  const csv = readFileSync(csvPath, "utf8");
  const lines = csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const [headerLine, ...dataLines] = lines;
  const headers = parseCsvLine(headerLine);

  return dataLines
    .map((line, index) => {
      const values = parseCsvLine(line);
      const row = Object.fromEntries(headers.map((header, cellIndex) => [header, values[cellIndex] ?? ""]));
      return createEntry(row, index);
    })
    .filter((entry): entry is DictionaryEntry => Boolean(entry));
}
