import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallDisplay } from "../ToolCallDisplay";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

function makeToolInvocation(
  overrides: Partial<ToolInvocation> &
    Pick<ToolInvocation, "state" | "toolName">
): ToolInvocation {
  return {
    toolCallId: "test-id",
    args: {},
    ...overrides,
  } as ToolInvocation;
}

// str_replace_editor — create

test("shows 'Created' and filename when create is completed", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "create", path: "/App.jsx" },
      })}
    />
  );

  expect(screen.getByText("Created")).toBeDefined();
  expect(screen.getByText("App.jsx")).toBeDefined();
});

test("shows 'Creating' and filename when create is in progress", () => {
  const { container } = render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "call",
        args: { command: "create", path: "/App.jsx" },
      })}
    />
  );

  expect(screen.getByText("Creating")).toBeDefined();
  expect(screen.getByText("App.jsx")).toBeDefined();
  expect(container.querySelector(".animate-spin")).not.toBeNull();
});

// str_replace_editor — str_replace

test("shows 'Edited' and filename when str_replace is completed", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "str_replace", path: "/components/Button.tsx" },
      })}
    />
  );

  expect(screen.getByText("Edited")).toBeDefined();
  expect(screen.getByText("Button.tsx")).toBeDefined();
});

// str_replace_editor — insert

test("shows 'Edited' and filename when insert is completed", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "insert", path: "/App.jsx", insert_line: 5, new_str: "// comment" },
      })}
    />
  );

  expect(screen.getByText("Edited")).toBeDefined();
  expect(screen.getByText("App.jsx")).toBeDefined();
});

// str_replace_editor — view

test("shows 'Viewed' when view is completed", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "result",
        result: "file contents",
        args: { command: "view", path: "/App.jsx" },
      })}
    />
  );

  expect(screen.getByText("Viewed")).toBeDefined();
  expect(screen.getByText("App.jsx")).toBeDefined();
});

test("shows 'Viewing' when view is in progress", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "call",
        args: { command: "view", path: "/App.jsx" },
      })}
    />
  );

  expect(screen.getByText("Viewing")).toBeDefined();
});

// file_manager — rename

test("shows 'Renamed' with both filenames when rename is completed", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "file_manager",
        state: "result",
        result: { success: true },
        args: { command: "rename", path: "/old.jsx", new_path: "/new.jsx" },
      })}
    />
  );

  expect(screen.getByText("Renamed")).toBeDefined();
  expect(screen.getByText("old.jsx to new.jsx")).toBeDefined();
});

// file_manager — delete

test("shows 'Deleted' and filename when delete is completed", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "file_manager",
        state: "result",
        result: { success: true },
        args: { command: "delete", path: "/temp.tsx" },
      })}
    />
  );

  expect(screen.getByText("Deleted")).toBeDefined();
  expect(screen.getByText("temp.tsx")).toBeDefined();
});

// Edge cases

test("handles partial-call state with no args gracefully", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "partial-call",
        args: {},
      })}
    />
  );

  expect(screen.getByText("Using editor")).toBeDefined();
});

test("falls back to raw toolName for unknown tools", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "unknown_tool",
        state: "result",
        result: "ok",
      })}
    />
  );

  expect(screen.getByText("unknown_tool")).toBeDefined();
});

// Visual indicators

test("shows green dot for completed state", () => {
  const { container } = render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "create", path: "/App.jsx" },
      })}
    />
  );

  expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("shows spinner for in-progress state", () => {
  const { container } = render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "call",
        args: { command: "create", path: "/App.jsx" },
      })}
    />
  );

  expect(container.querySelector(".animate-spin")).not.toBeNull();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

// Filename extraction

test("extracts basename from nested path", () => {
  render(
    <ToolCallDisplay
      toolInvocation={makeToolInvocation({
        toolName: "str_replace_editor",
        state: "result",
        result: "Success",
        args: { command: "create", path: "/components/ui/Card.tsx" },
      })}
    />
  );

  expect(screen.getByText("Card.tsx")).toBeDefined();
});
