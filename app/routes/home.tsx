import { useState } from "react";
import { Reorder } from "motion/react";
import { toast } from "sonner";
import type { Route } from "./+types/home";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "~/components/ui/menubar";
import { CheatItem } from "~/components/cheat-item";
import type { Cheat, ChtFile } from "~/lib/cht";
import { parseChtFile, serializeChtFile } from "~/lib/cht";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Cht Editor" },
    { name: "description", content: "Welcome to Cht Editor!" },
  ];
}

export default function Home() {
  const [chtFile, setChtFile] = useState<ChtFile | null>(null);
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await parseChtFile(file);
      setChtFile(parsed);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to read file");
      // Reset the input so the same file can be retried after fixing it
      e.target.value = "";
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

  const handleDeleteCheat = (cheatId: string) => {
    setChtFile((prevChtFile) => {
      if (!prevChtFile) return null;
      return {
        ...prevChtFile,
        cheatsCount: prevChtFile.cheatsCount - 1,
        cheats: prevChtFile.cheats.filter((c) => c.id !== cheatId),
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
                      onDeleteCheat={handleDeleteCheat}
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
