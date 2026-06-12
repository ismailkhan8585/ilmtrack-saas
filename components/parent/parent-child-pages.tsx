"use client";

import { useState } from "react";
import { ChildSelector, type ChildOption } from "@/components/shared/child-selector";

export function useSelectedChild(children: ChildOption[]) {
  const [selectedId, setSelectedId] = useState(children[0]?.id ?? "");
  return { selectedId, setSelectedId, selected: children.find((c) => c.id === selectedId) };
}

export function ParentChildWrapper({
  children,
  childSelector,
  content,
}: {
  children: ChildOption[];
  childSelector: React.ReactNode;
  content: (childId: string) => React.ReactNode;
}) {
  const { selectedId, setSelectedId } = useSelectedChild(children);

  if (children.length === 0) {
    return (
      <p className="py-12 text-center text-gray-500">
        No children linked to your account. Contact school admin.
      </p>
    );
  }

  return (
    <>
      <ChildSelector children={children} value={selectedId} onChange={setSelectedId} />
      {childSelector}
      {content(selectedId)}
    </>
  );
}
