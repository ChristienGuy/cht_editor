export type Cheat = {
  id: string;
  description: string;
  code: string;
  enabled: boolean;
};

export type ChtFile = {
  name: string;
  cheats: Cheat[];
};

export function serializeCode(code: string): string {
  // All new lines and spaces should be replaced with +
  // There should be no trailing +
  return code.replace(/ |\n/g, "+").replace(/\+$/, "");
}

export function serializeChtFile(chtFile: ChtFile): string {
  return `cheats = ${chtFile.cheats.length}
${chtFile.cheats
  .map(
    (cheat, index) => `
cheat${index}_desc = "${cheat.description}"
cheat${index}_code = "${serializeCode(cheat.code)}"
cheat${index}_enable = ${cheat.enabled}`
  )
  .join("\n")}`;
}

// There are two types of code:
// 1. Code Breaker codes are in the format:
// XXXXXXXX+XXXX+YYYYYYYY+YYYY etc.
// We need to parse the code and return a string with the code in the format:
// XXXXXXXX XXXX
// YYYYYYYY YYYY
// 2. Action Replay/Game Shark codes are in the format:
// XXXXXXXX+YYYYYYYY etc.
// We need to parse the code and return a string with the code in the format:
// XXXXXXXX
// YYYYYYYY
export function parseCode(code: string): string {
  const parts = code.split("+");
  let result = "";

  if (parts.length === 1) {
    return code;
  }

  const isCodeBreaker = parts[1].length === 4;
  if (isCodeBreaker) {
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) {
        result += parts[i] + " ";
      } else {
        result += parts[i] + "\n";
      }
    }
  } else {
    for (let i = 0; i < parts.length; i++) {
      result += parts[i] + "\n";
    }
  }

  // Remove trailing new lines
  return result.replace(/\n$/, "");
}

// The input file has a header line `cheats = N`, followed by N cheat
// blocks. Each block is preceded by a blank line and contains three
// `key = value` lines in order: description, code, enable.
//
// cheat0_desc = "..."
// cheat0_code = "..."
// cheat0_enable = false
//
// cheat1_desc = "..."
// cheat1_code = "..."
// cheat1_enable = true
export function parseChtFile(file: File): Promise<ChtFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () =>
      reject(new Error(`Failed to read ${file.name}`));

    reader.onload = () => {
      try {
        resolve(parseChtText(String(reader.result), file.name));
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    };

    reader.readAsText(file);
  });
}

function parseChtText(text: string, name: string): ChtFile {
  const lines = text.split("\n");

  // Validate the `cheats = N` header exists so we fail early on non-.cht
  // input. The count itself is derived from cheats.length at serialize time.
  const header = lines[0]?.split(" = ")[1];
  if (header === undefined || !Number.isFinite(parseInt(header, 10))) {
    throw new Error(
      `Invalid .cht file: missing or unreadable "cheats = N" header`
    );
  }

  const cheats: Cheat[] = [];
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] !== "") continue;

    const descValue = lines[i + 1]?.split(" = ")[1];
    const codeValue = lines[i + 2]?.split(" = ")[1];
    const enableValue = lines[i + 3]?.split(" = ")[1];

    if (
      descValue === undefined ||
      codeValue === undefined ||
      enableValue === undefined
    ) {
      throw new Error(
        `Malformed .cht file: truncated or missing cheat block near line ${i + 1}`
      );
    }

    cheats.push({
      id: crypto.randomUUID(),
      description: descValue.replace(/^"|"$/g, ""),
      code: parseCode(codeValue.replace(/^"|"$/g, "")),
      enabled: enableValue === "true",
    });

    i += 3;
  }

  return { name, cheats };
}
