import { useState } from "react";
import type { Chain } from "../types";

interface Props {
  chains: Chain[];
  activeChain: Chain;
  onSelect: (chainId: number) => void;
  onRename: (chainId: number, name: string) => void;
  onCreate: (name: string) => void;
}

export function ChainSwitcher({ chains, activeChain, onSelect, onRename, onCreate }: Props) {
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(activeChain.name);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  function commitRename() {
    const trimmed = renameValue.trim();
    if (trimmed && trimmed !== activeChain.name) onRename(activeChain.id, trimmed);
    setRenaming(false);
  }

  return (
    <div className="mb-6 px-2">
      {renaming ? (
        <input
          autoFocus
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => e.key === "Enter" && commitRename()}
          className="border-b border-foam-100/20 bg-transparent text-sm text-foam-200/80 focus:outline-none"
        />
      ) : (
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setRenameValue(activeChain.name);
              setRenaming(true);
            }}
            className="text-sm tracking-wide text-foam-200/60"
          >
            {activeChain.name}
          </button>
          <button onClick={() => setPickerOpen(true)} className="text-xs text-foam-200/30">
            切り替える ⌄
          </button>
        </div>
      )}

      {pickerOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-deep-950/60 backdrop-blur-sm"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-gradient-to-b from-deep-800 to-deep-900
                       border-t border-foam-100/10 px-6 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]
                       animate-[slideUp_0.25s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-foam-100/20" />
            <p className="mb-3 text-center text-sm text-foam-200/50">今日は、どの流れにする？</p>

            <div className="flex flex-col gap-2">
              {chains.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelect(c.id);
                    setPickerOpen(false);
                  }}
                  className={`rounded-2xl px-4 py-3 text-left text-sm ${
                    c.id === activeChain.id ? "bg-mist-300/20 text-foam-100" : "bg-foam-100/5 text-foam-200/60"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {!creating ? (
              <button
                onClick={() => setCreating(true)}
                className="mt-3 w-full rounded-2xl border border-dashed border-foam-100/15 px-4 py-3 text-sm text-foam-200/40"
              >
                + 新しい流れを作る
              </button>
            ) : (
              <div className="mt-3">
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="流れの名前（例: 休日の流れ）"
                  className="w-full rounded-lg border border-foam-100/10 bg-deep-950/40 px-3 py-2 text-sm
                             placeholder:text-foam-200/30 focus:outline-none focus:ring-1 focus:ring-mist-300/40"
                />
                <div className="mt-3 flex justify-end gap-2 text-sm">
                  <button onClick={() => setCreating(false)} className="px-3 py-1.5 text-foam-200/50">
                    閉じる
                  </button>
                  <button
                    disabled={!newName.trim()}
                    onClick={() => {
                      onCreate(newName.trim());
                      setNewName("");
                      setCreating(false);
                      setPickerOpen(false);
                    }}
                    className="rounded-lg bg-mist-300/20 px-3 py-1.5 text-foam-100 disabled:opacity-30"
                  >
                    作る
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
