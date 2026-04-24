export type Cheat = {
  id: string;
  description: string;
  code: string;
  enabled: boolean;
};

export type ChtFile = {
  name: string;
  cheatsCount: number;
  cheats: Cheat[];
};

export function serializeCode(code: string): string {
  // All new lines and spaces should be replaced with +
  // There should be no trailing +
  return code.replace(/ |\n/g, "+").replace(/\+$/, "");
}

export function serializeChtFile(chtFile: ChtFile): string {
  return `cheats = ${chtFile.cheatsCount}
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

export function parseChtFile(file: File): Promise<ChtFile> {
  // The input file will have a first line that has the count of cheats
  // e.g cheats = 74
  // Then the file will have 74 lines of cheats
  // Each cheat will be grouped by empty lines before and after it
  // The file can have a mix of code breaker and action replay/game shark codes
  // The file can have a mix of single line and multi line codes
  // The file can have a mix of enabled and disabled codes
  // The file will not have a trailing new line
  // e.g
  // cheat0_desc = "..."
  // cheat0_code = "..."
  // cheat0_enable = false
  //
  // cheat1_desc = "..."
  // cheat1_code = "..."
  // cheat1_enable = true
  // ...
  const reader = new FileReader();

  const chtFile: ChtFile = {
    name: file.name,
    cheatsCount: 0,
    cheats: [],
  };

  return new Promise((resolve) => {
    reader.onload = () => {
      const text = reader.result as string;

      const lines = text.split("\n");

      const cheatsCount = parseInt(lines[0].split(" = ")[1]);
      const cheats: Cheat[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];

        if (line === "") {
          cheats.push({
            id: crypto.randomUUID(),
            description: lines[i + 1].split(" = ")[1].replace(/^"|"$/g, ""),
            code: parseCode(lines[i + 2].split(" = ")[1].replace(/^"|"$/g, "")),
            enabled: lines[i + 3].split(" = ")[1] === "true",
          });

          i += 3;
        }
      }

      chtFile.cheats = cheats;
      chtFile.cheatsCount = cheatsCount;

      resolve(chtFile);
    };

    reader.readAsText(file);
  });
}
