"use client";
import { useState } from "react";
export default function Page() { const [count, add] = useState(0); return <button onClick={() => add(count + 1)}>Hello from next {count}</button>; }
