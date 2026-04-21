// Shows the cleaned-up transcript and a Copy button.
// When empty, shows a placeholder.

import { useState } from "react";

type TranscriptDisplayProps = {
  text: string;
};

export function TranscriptDisplay({ text }: TranscriptDisplayProps) {
  const [justCopied, setJustCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    // navigator.clipboard.writeText is the modern way to copy text in the browser.
    await navigator.clipboard.writeText(text);
    setJustCopied(true);
    // Reset the "Copied!" label after 1.5 seconds.
    setTimeout(() => setJustCopied(false), 1500);
  }

  return (
    <div className="w-full max-w-2xl">
      <div className="bg-white border border-gray-200 rounded-lg p-4 min-h-[8rem] shadow-sm">
        {text ? (
          <p className="text-gray-900 whitespace-pre-wrap">{text}</p>
        ) : (
          <p className="text-gray-400 italic">
            Your transcript will appear here...
          </p>
        )}
      </div>

      <div className="flex justify-end mt-2">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!text}
          className="px-4 py-2 rounded-md bg-gray-800 text-white text-sm hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {justCopied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
