import { useRef, useState } from "react";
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
  inputId,
  onSetCheat,
  handleCommit,
  handleDoubleClick,
  handleKeyDown,
}: {
  editing: boolean;
  index: number;
  cheat: Cheat;
  inputId: string;
  onSetCheat: (cheat: Cheat) => void;
  handleCommit: () => void;
  handleDoubleClick: (type: "code" | "description") => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}) {
  return editing ? (
    <div className="flex gap-2">
      <label htmlFor={inputId}>cheat{index}_code =</label>
      <CheatItemInput
        id={inputId}
        autoFocus
        value={`"${cheat.code}"`}
        onChange={(e) =>
          onSetCheat({
            ...cheat,
            code: e.target.value.replace(/^"|"$/g, ""),
          })
        }
        onBlur={handleCommit}
        onKeyDown={handleKeyDown}
      />
    </div>
  ) : (
    <span onDoubleClick={() => handleDoubleClick("code")}>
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
  // Snapshot the field value when edit mode opens so Escape can revert it.
  const originalValue = useRef("");

  const descInputId = `cheat-${cheat.id}-desc`;
  const codeInputId = `cheat-${cheat.id}-code`;

  const handleDoubleClick = (type: "description" | "code") => {
    if (editing.description || editing.code) return;

    originalValue.current = type === "description" ? cheat.description : cheat.code;
    setIsEditing({
      description: type === "description",
      code: type === "code",
    });
  };

  const handleCommit = () => {
    setIsEditing({ code: false, description: false });
  };

  const handleCancel = () => {
    if (editing.description) {
      onSetCheat({ ...cheat, description: originalValue.current });
    } else if (editing.code) {
      onSetCheat({ ...cheat, code: originalValue.current });
    }
    setIsEditing({ code: false, description: false });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCommit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    }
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
            <label htmlFor={descInputId}>cheat{index}_desc =</label>
            <CheatItemInput
              id={descInputId}
              autoFocus
              value={`"${cheat.description}"`}
              onChange={(e) =>
                onSetCheat({
                  ...cheat,
                  description: e.target.value.replace(/^"|"$/g, ""),
                })
              }
              onBlur={handleCommit}
              onKeyDown={handleKeyDown}
            />
          </span>
        ) : (
          <span onDoubleClick={() => handleDoubleClick("description")}>
            cheat{index}_desc ={" "}
            <CheatItemValue>"{cheat.description}"</CheatItemValue>
          </span>
        )}
        <CheatItemCode
          editing={editing.code}
          index={index}
          cheat={cheat}
          inputId={codeInputId}
          onSetCheat={onSetCheat}
          handleCommit={handleCommit}
          handleDoubleClick={handleDoubleClick}
          handleKeyDown={handleKeyDown}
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
