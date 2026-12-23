import { reuse } from "@adoriona/orion-host";
import { useRef } from "react";

/** `value` with the parts that did not change since the last render kept, so a memo sees them equal. */
export function useKept<Value>(value: Value): Value {
  const last = useRef<Value>(value);
  last.current = reuse(last.current, value);
  return last.current;
}
