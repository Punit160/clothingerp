"use client";

import { useEffect, useState } from "react";
import { subscribe } from "@/services/memory";

export function useDbVersion() {
  const [version, setVersion] = useState(0);
  useEffect(() => subscribe(() => setVersion((value) => value + 1)), []);
  return version;
}
