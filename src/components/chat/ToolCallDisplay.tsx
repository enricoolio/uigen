import { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";

interface ToolCallDisplayProps {
  toolInvocation: ToolInvocation;
}

function basename(path: string): string {
  return path.replace(/^\//, "").split("/").pop() || "";
}

function getDisplayInfo(toolInvocation: ToolInvocation): {
  label: string;
  fileName: string;
} {
  const { toolName, args } = toolInvocation;
  const isDone = toolInvocation.state === "result";
  const command = args?.command as string | undefined;
  const path = args?.path as string | undefined;

  let label: string;
  let fileName = path ? basename(path) : "";

  if (toolName === "str_replace_editor") {
    switch (command) {
      case "create":
        label = isDone ? "Created" : "Creating";
        break;
      case "str_replace":
        label = isDone ? "Edited" : "Editing";
        break;
      case "insert":
        label = isDone ? "Edited" : "Editing";
        break;
      case "view":
        label = isDone ? "Viewed" : "Viewing";
        break;
      default:
        label = isDone ? "Used editor" : "Using editor";
        break;
    }
  } else if (toolName === "file_manager") {
    switch (command) {
      case "rename": {
        const newPath = args?.new_path as string | undefined;
        label = isDone ? "Renamed" : "Renaming";
        if (fileName && newPath) {
          fileName = `${fileName} to ${basename(newPath)}`;
        }
        break;
      }
      case "delete":
        label = isDone ? "Deleted" : "Deleting";
        break;
      default:
        label = isDone ? "Managed files" : "Managing files";
        break;
    }
  } else {
    label = toolName;
  }

  return { label, fileName };
}

export function ToolCallDisplay({ toolInvocation }: ToolCallDisplayProps) {
  const isDone = toolInvocation.state === "result";
  const { label, fileName } = getDisplayInfo(toolInvocation);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">
        {label}
        {fileName && (
          <>
            {" "}
            <span className="font-mono">{fileName}</span>
          </>
        )}
      </span>
    </div>
  );
}
