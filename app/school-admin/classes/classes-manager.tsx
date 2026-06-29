"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ClassData = {
  id: string;
  name: string;
  _count: { students: number };
  sections: { id: string; name: string; _count: { students: number } }[];
};

export function ClassesManager({ initial }: { initial: ClassData[] }) {
  const [classes, setClasses] = useState(initial);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);

  async function addClass() {
    if (!newName.trim()) return;
    setLoading(true);
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    setLoading(false);
    if (res.ok) {
      const { class: cls } = await res.json();
      setClasses((c) => [...c, { ...cls, _count: { students: 0 }, sections: [] }]);
      setNewName("");
      toast.success("Class created");
    } else {
      toast.error("Failed to create class");
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Class</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3">
          <Input
            placeholder="e.g. Class 6"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Button onClick={addClass} loading={loading}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {classes.map((cls) => (
          <Card key={cls.id} hover>
            <CardHeader>
              <CardTitle>{cls.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600">
                {cls._count.students} students · {cls.sections.length} sections
              </p>
              {cls.sections.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm">
                  {cls.sections.map((s) => (
                    <li key={s.id} className="text-gray-600">
                      {s.name} ({s._count.students})
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
