import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";

export default function StartbdTeaser() {
  return (
    <aside className="startbd-teaser" aria-label="StartBD Ecosystem portfolio">
      <div className="startbd-teaser__rail" aria-hidden="true"><i></i><i></i><i></i></div>
      <div>
        <p className="startbd-teaser__eyebrow">StartBD Ecosystem / Operator portfolio</p>
        <p className="startbd-teaser__copy">The investment thesis has an operating counterpart: a curated portfolio of global AI products and Bangladesh digital-infrastructure ventures.</p>
      </div>
      <Link href="/ecosystem" className="startbd-teaser__link">View 8 selected ventures <ArrowUpRight size={16} /></Link>
    </aside>
  );
}
