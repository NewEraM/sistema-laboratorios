
"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

export type DocumentStatus =
  | "Rascunho"
  | "Em revisão"
  | "Aguardando aprovação"
  | "Publicado"
  | "Arquivado"
  | "Ajustes solicitados";

export type DocumentItem = {
  id: string;
  code: string;
  name: string;
  category: string;
  description: string;
  version: string;
  responsible: string;
  createdAt: string;
  notes: string;
  updated: string;
  status: DocumentStatus;
  fileName: string;
  file?: File;
};

export type AuditEvent = {
  id: string;
  date: string;
  user: string;
  action: string;
  document: string;
  details: string;
  category: "Documento" | "Revisão" | "Aprovação" | "Sistema";
};

type LabControlContextType = {
  documents: DocumentItem[];
  auditEvents: AuditEvent[];
  addDocument: (
    document: Omit<DocumentItem, "id" | "updated" | "version" | "status">
  ) => void;
  updateDocument: (id: string, changes: Partial<DocumentItem>) => void;
  deleteDocument: (id: string) => void;
  sendToReview: (id: string) => boolean;
  requestAdjustments: (id: string, comment: string) => boolean;
  sendToApproval: (id: string, comment?: string) => boolean;
  approveDocument: (id: string, note?: string) => boolean;
  archiveDocument: (id: string) => boolean;
  restoreDocument: (id: string) => boolean;
};

const LabControlContext = createContext<LabControlContextType | undefined>(
  undefined
);

function currentDate() {
  return new Date().toLocaleString("pt-BR");
}

export function LabControlProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);

  const addAuditEvent = useCallback(
    (
      action: string,
      document: string,
      details: string,
      category: AuditEvent["category"] = "Documento"
    ) => {
      const event: AuditEvent = {
        id: crypto.randomUUID(),
        date: currentDate(),
        user: "Usuário da demonstração",
        action,
        document,
        details,
        category,
      };

      setAuditEvents((previous) => [event, ...previous]);
    },
    []
  );

  const addDocument = useCallback(
    (
      document: Omit<DocumentItem, "id" | "updated" | "version" | "status">
    ) => {
      const newDocument: DocumentItem = {
        ...document,
        id: crypto.randomUUID(),
        version: "v1.0",
        updated: currentDate(),
        status: "Rascunho",
      };

      setDocuments((previous) => [newDocument, ...previous]);

      addAuditEvent(
        "Documento cadastrado",
        document.name,
        `Documento ${document.code} criado na demonstração.`
      );
    },
    [addAuditEvent]
  );

  const updateDocument = useCallback(
    (id: string, changes: Partial<DocumentItem>) => {
      setDocuments((previous) =>
        previous.map((document) =>
          document.id === id
            ? { ...document, ...changes, updated: currentDate() }
            : document
        )
      );

      addAuditEvent(
        "Documento atualizado",
        id,
        "Informações do documento atualizadas."
      );
    },
    [addAuditEvent]
  );

  const deleteDocument = useCallback(
    (id: string) => {
      const document = documents.find((item) => item.id === id);
      if (!document) return;

      setDocuments((previous) =>
        previous.filter((item) => item.id !== id)
      );

      addAuditEvent(
        "Documento excluído",
        document.name,
        `Documento ${document.code} excluído da demonstração.`
      );
    },
    [documents, addAuditEvent]
  );

  const changeStatus = useCallback(
    (
      id: string,
      status: DocumentStatus,
      action: string,
      details: string,
      category: AuditEvent["category"],
      notes?: string
    ): boolean => {
      const document = documents.find((item) => item.id === id);

      if (!document) {
        return false;
      }

      setDocuments((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                ...(notes !== undefined ? { notes } : {}),
                updated: currentDate(),
              }
            : item
        )
      );

      addAuditEvent(action, document.name, details, category);

      return true;
    },
    [documents, addAuditEvent]
  );

  const sendToReview = useCallback(
    (id: string) =>
      changeStatus(
        id,
        "Em revisão",
        "Documento enviado para revisão",
        "Documento encaminhado para análise.",
        "Revisão"
      ),
    [changeStatus]
  );

  const requestAdjustments = useCallback(
    (id: string, comment: string) => {
      if (!comment.trim()) return false;

      return changeStatus(
        id,
        "Ajustes solicitados",
        "Ajustes solicitados",
        comment.trim(),
        "Revisão",
        comment.trim()
      );
    },
    [changeStatus]
  );

  const sendToApproval = useCallback(
    (id: string, comment = "") =>
      changeStatus(
        id,
        "Aguardando aprovação",
        "Documento enviado para aprovação",
        comment.trim() || "Revisão concluída; documento encaminhado ao aprovador.",
        "Aprovação",
        comment.trim() || undefined
      ),
    [changeStatus]
  );

  const approveDocument = useCallback(
    (id: string, note = "") =>
      changeStatus(
        id,
        "Publicado",
        "Documento aprovado",
        note.trim() || "Documento aprovado e publicado.",
        "Aprovação",
        note.trim() || undefined
      ),
    [changeStatus]
  );

  const archiveDocument = useCallback(
    (id: string) =>
      changeStatus(
        id,
        "Arquivado",
        "Documento arquivado",
        "Documento movido para o arquivo.",
        "Documento"
      ),
    [changeStatus]
  );

  const restoreDocument = useCallback(
    (id: string) =>
      changeStatus(
        id,
        "Publicado",
        "Documento restaurado",
        "Documento restaurado do arquivo.",
        "Documento"
      ),
    [changeStatus]
  );

  return (
    <LabControlContext.Provider
      value={{
        documents,
        auditEvents,
        addDocument,
        updateDocument,
        deleteDocument,
        sendToReview,
        requestAdjustments,
        sendToApproval,
        approveDocument,
        archiveDocument,
        restoreDocument,
      }}
    >
      {children}
    </LabControlContext.Provider>
  );
}

export function useLabControl() {
  const context = useContext(LabControlContext);

  if (!context) {
    throw new Error(
      "useLabControl deve ser utilizado dentro de LabControlProvider."
    );
  }

  return context;
}
