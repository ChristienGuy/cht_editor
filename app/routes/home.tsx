import { useEffect, useState } from "react";
import { Reorder, useDragControls, useMotionValue } from "motion/react";
import type { Route } from "./+types/home";
import { Button } from "~/components/ui/button";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";
import { Outlet } from "react-router";
import { Checkbox } from "~/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog";
import { toast } from "sonner";
import { Textarea } from "~/components/ui/textarea";
import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "~/components/ui/menubar";
import { GripVerticalIcon } from "lucide-react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

type Cheat = {
  id: string;
  description: string;
  code: string;
  enabled: boolean;
};

type ChtFile = {
  name: string;
  cheatsCount: number;
  cheats: Cheat[];
};

function serializeCode(code: string): string {
  // All new lines and spaces should be replaced with +
  // There should be no trailing +
  return code.replace(/ |\n/g, "+").replace(/\+$/, "");
}

function serializeChtFile(chtFile: ChtFile): string {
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
function parseCode(code: string) {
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

function parseChtFile(file: File): Promise<ChtFile> {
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
  // cheat73_desc = "..."
  // cheat73_code = "..."
  // cheat73_enable = true
  const reader = new FileReader();

  const chtFile: ChtFile = {
    name: file.name,
    cheatsCount: 0,
    cheats: [],
  };

  return new Promise((resolve, reject) => {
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

function CheatItemInput(props: React.ComponentProps<"input">) {
  return (
    <input
      className="rounded-[2px] outline w-content outline-offset-6 field-sizing-content"
      {...props}
    />
  );
}

function CheatItemValue(props: React.ComponentProps<"span">) {
  return <span className="p-2 -ml-2 rounded-md hover:outline" {...props} />;
}

function CheatItem({
  onSetCheat,
  cheat,
  index,
}: {
  onSetCheat: (cheat: Cheat) => void;
  cheat: Cheat;
  index: number;
}) {
  const controls = useDragControls();
  const [editing, setIsEditing] = useState({
    description: false,
    code: false,
  });

  // Add a keyboard listener to handler the enter or escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        handleBlur();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleDoubleClick = (type: "description" | "code") => {
    if (editing.description || editing.code) return;

    if (type === "description") {
      setIsEditing({ code: false, description: true });
    } else {
      setIsEditing({ code: true, description: false });
    }
  };

  const handleBlur = () => {
    setIsEditing({ code: false, description: false });
  };

  return (
    <Reorder.Item
      value={cheat}
      dragControls={controls}
      dragListener={false}
      className="group flex gap-2 items-center bg-gray-200/10 backdrop-blur-[3px]"
    >
      <button
        className="transition duration-200 cursor-grab opacity-0 scale-50 blur-[3px] group-hover:opacity-100 group-hover:scale-100 group-hover:blur-none"
        onPointerDown={(e) => controls.start(e)}
      >
        <GripVerticalIcon className="text-gray-600" size={18} />
      </button>
      <pre className="flex flex-col gap-2 text-md w-full">
        {editing.description ? (
          <span className="flex gap-2">
            <label htmlFor="description">cheat{index}_desc =</label>
            <CheatItemInput
              autoFocus
              className="rounded-[2px] outline w-content outline-offset-6 field-sizing-content"
              value={`"${cheat.description}"`}
              onChange={(e) =>
                onSetCheat({
                  ...cheat,
                  description: e.target.value.replace(/^"|"$/g, ""),
                })
              }
              onBlur={handleBlur}
            />
          </span>
        ) : (
          <span
            onDoubleClick={() => handleDoubleClick("description")}
            onBlur={handleBlur}
          >
            cheat{index}_desc ={" "}
            <CheatItemValue>"{cheat.description}"</CheatItemValue>
          </span>
        )}
        {editing.code ? (
          <div className="flex gap-2">
            <label htmlFor="code">cheat{index}_code =</label>
            <CheatItemInput
              autoFocus
              value={`"${cheat.code}"`}
              onChange={(e) =>
                onSetCheat({
                  ...cheat,
                  code: e.target.value.replace(/^"|"$/g, ""),
                })
              }
              onBlur={handleBlur}
            />
          </div>
        ) : (
          <span
            onDoubleClick={() => handleDoubleClick("code")}
            onBlur={handleBlur}
          >
            cheat{index}_code ={" "}
            <CheatItemValue>"{serializeCode(cheat.code)}"</CheatItemValue>
          </span>
        )}
        <span>
          cheat{index}_enable = {cheat.enabled ? "true" : "false"}
        </span>
      </pre>
    </Reorder.Item>
  );
}
export default function Home() {
  const [chtFile, setChtFile] = useState<ChtFile | null>(null);
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      const chtFile = await parseChtFile(file);
      setChtFile(chtFile);
    }
  };

  const handleReorder = (newOrder: Cheat[]) => {
    if (!chtFile) return;

    setChtFile({
      ...chtFile,
      cheats: newOrder,
    });
  };

  const handleNewCheat = () => {
    const newCheat = {
      id: crypto.randomUUID(),
      description: "New cheat",
      code: "test",
      enabled: false,
    };

    setChtFile((prevChtFile) => {
      if (!prevChtFile) return null;

      return {
        ...prevChtFile,
        cheatsCount: prevChtFile.cheatsCount + 1,
        cheats: [...prevChtFile.cheats, newCheat],
      };
    });
  };

  const handleSetCheat = (cheat: Cheat) => {
    setChtFile((prevChtFile) => {
      if (!prevChtFile) return null;
      return {
        ...prevChtFile,
        cheats: prevChtFile.cheats.map((c) => (c.id === cheat.id ? cheat : c)),
      };
    });
  };

  const handleDownload = () => {
    if (!chtFile) return;

    const blob = new Blob([serializeChtFile(chtFile)], {
      type: "text/plain",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = chtFile.name;
    a.click();
  };

  const handleCopyToClipboard = () => {
    if (!chtFile) return;

    navigator.clipboard.writeText(serializeChtFile(chtFile));
    toast.success("Copied to clipboard");
  };

  return (
    <div className="p-2 gap-4 flex flex-col">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onClick={handleDownload}>Download</MenubarItem>
            <MenubarItem onClick={handleCopyToClipboard}>
              Copy to clipboard
            </MenubarItem>
            <MenubarItem>Add new file</MenubarItem>
            <MenubarItem onClick={handleNewCheat}>Add new cheat</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      {chtFile === null && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="file">Upload File</Label>
          <Input
            className="cursor-pointer hover:bg-gray-50"
            type="file"
            id="file"
            onChange={handleFileChange}
          />
        </div>
      )}

      {chtFile && (
        <div className="flex flex-col gap-4">
          <code className="bg-gray-200 rounded-xl overflow-clip">
            <ScrollArea type="auto">
              <div className="py-8 px-4">
                <Reorder.Group
                  className="flex flex-col gap-6 pr-4"
                  values={chtFile.cheats}
                  onReorder={handleReorder}
                >
                  {chtFile.cheats.map((cheat, index) => (
                    <CheatItem
                      onSetCheat={handleSetCheat}
                      key={cheat.id}
                      cheat={cheat}
                      index={index}
                    />
                  ))}
                </Reorder.Group>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </code>
        </div>
      )}
    </div>
  );
}
