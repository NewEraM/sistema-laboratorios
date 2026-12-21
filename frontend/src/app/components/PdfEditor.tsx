
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type PdfEditorProps = {
  file: File;
  onSave: (file: File) => void;
  onClose: () => void;
};

export default function PdfEditor({
  file,
  onSave,
  onClose,
}: PdfEditorProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const bufferRef = useRef<ArrayBuffer | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  const sendPdf = useCallback(() => {
    const frame = iframeRef.current;
    const originalBuffer = bufferRef.current;

    if (!ready || !frame?.contentWindow || !originalBuffer) return;

    const buffer = originalBuffer.slice(0);

    frame.contentWindow.postMessage(
      {
        type: "LABCONTROL_OPEN_PDF",
        name: file.name,
        buffer,
      },
      window.location.origin,
      [buffer]
    );

    bufferRef.current = null;
  }, [file.name, ready]);

  useEffect(() => {
    let cancelled = false;

    async function prepareFile() {
      try {
        setError("");
        bufferRef.current = await file.arrayBuffer();

        if (!cancelled) sendPdf();
      } catch (error) {
        console.error(error);
        if (!cancelled) setError("Não foi possível carregar o arquivo PDF.");
      }
    }

    prepareFile();

    return () => {
      cancelled = true;
      bufferRef.current = null;
    };
  }, [file, sendPdf]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;

      const data = event.data;

      if (data?.type !== "LABCONTROL_PDF_SAVED") return;
      if (!(data.buffer instanceof ArrayBuffer)) return;

      const editedFile = new File(
        [data.buffer],
        data.name || "documento-corrigido.pdf",
        { type: "application/pdf" }
      );

      onSave(editedFile);
    }

    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [onSave]);

  return (
    <div className="fixed inset-0 z-[100] bg-gray-950">
        <div className="absolute bottom-5 right-5 z-[110]">  <button
    type="button"
    onClick={onClose}
    className="rounded-md border border-gray-600 bg-gray-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-700"
  >
    Fechar editor
  </button>
</div>
      {error && (
        <div className="absolute left-3 top-3 z-[110] rounded-lg bg-red-100 px-4 py-2 text-sm text-red-800">
          {error}
        </div>
      )}

      <iframe
        ref={iframeRef}
        src="/pdf-studio/index.html"
        title="Editor de PDF"
        onLoad={() => setReady(true)}
        className="h-full w-full border-0"
      />
    </div>
  );
}
