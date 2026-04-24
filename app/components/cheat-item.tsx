import { useEffect, useState } from "react";
import { Reorder, useDragControls } from "motion/react";
import { GripVerticalIcon, Trash2Icon } from "lucide-react";
import { Checkbox } from "~/components/ui/checkbox";
import type { Cheat } from "~/lib/cht";
import { serializeCode } from "~/lib/cht";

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

function CheatItemCode({
  editing,
  index,
  cheat,
  onSetCheat,
  handleBlur,
  handleDoubleClick,
}: {
  editing: boolean;
  index: number;
  cheat: Cheat;
  onSetCheat: (cheat: Cheat) => void;
  handleBlur: () => void;
  handleDoubleClick: (type: "code" | "description") => void;
}) {
  return editing ? (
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
    <span onDoubleClick={() => handleDoubleClick("code")} onBlur={handleBlur}>
      cheat{index}_code ={" "}
      <CheatItemValue>"{serializeCode(cheat.code)}"</CheatItemValue>
    </span>
  );
}

export function CheatItem({
  onSetCheat,
  onDeleteCheat,
  cheat,
  index,
}: {
  onSetCheat: (cheat: Cheat) => void;
  onDeleteCheat: (cheatId: string) => void;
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
      <div className="flex transition duration-200 opacity-0 scale-50 blur-[3px] group-hover:opacity-100 group-hover:scale-100 group-hover:blur-none">
        <button
          className="cursor-grab"
          onPointerDown={(e) => controls.start(e)}
          aria-label={`Reorder ${cheat.description}`}
        >
          <GripVerticalIcon className="text-gray-600" size={18} />
        </button>
        <button
          className="cursor-pointer text-gray-600 hover:text-red-600"
          onClick={() => onDeleteCheat(cheat.id)}
          aria-label={`Delete ${cheat.description}`}
        >
          <Trash2Icon size={16} />
        </button>
      </div>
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
        <CheatItemCode
          editing={editing.code}
          index={index}
          cheat={cheat}
          onSetCheat={onSetCheat}
          handleBlur={handleBlur}
          handleDoubleClick={handleDoubleClick}
        />
        <span className="flex items-center gap-2">
          cheat{index}_enable ={" "}
          <Checkbox
            checked={cheat.enabled}
            onCheckedChange={(checked) =>
              onSetCheat({ ...cheat, enabled: checked === true })
            }
            aria-label={`Toggle ${cheat.description}`}
          />
          {cheat.enabled ? "true" : "false"}
        </span>
      </pre>
    </Reorder.Item>
  );
}
