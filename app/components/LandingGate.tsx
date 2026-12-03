"use client";

import { useState } from "react";
import LandingPage from "./LandingPage";

/** Shows the landing overlay until the visitor enters. */
export default function LandingGate() {
  const [show, setShow] = useState(true);
  return show ? <LandingPage onEnter={() => setShow(false)} /> : null;
}
