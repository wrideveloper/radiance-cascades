import * as THREE from "three";
import type { FullScreenPass } from "./FullScreenPass";

type Entry = { label: string; getTexture: () => THREE.Texture };

export class DebugRegistry {
  private entries: Entry[] = [];
  private activeIndex = 0;
  private labelEl: HTMLDivElement;

  constructor() {
    this.labelEl = document.createElement("div");

    document.body.appendChild(this.labelEl);
    this.labelEl.className = "debug-label";
  }

  register(label: string, getTexture: () => THREE.Texture) {
    this.entries.push({ label, getTexture });
  }

  cycle() {
    if (!this.entries.length) return;
    this.activeIndex = (this.activeIndex + 1) % this.entries.length;
    this.updateLabel();
  }

  bind(pass: FullScreenPass) {
    pass.material.uniforms.uInput.value = this.entries[this.activeIndex].getTexture();
  }

  applyTo(pass: FullScreenPass) {
    // pass.material.uniforms.uInput.value = this.entries[this.activeIndex].getTexture();
    this.bind(pass);
    this.updateLabel();
  }

  private lastLabel = "";
  private updateLabel() {
    const text = `view: ${this.entries[this.activeIndex].label}`;
    if (text == this.lastLabel) return;
    this.lastLabel = text;
    this.labelEl.textContent = text;
  }
}


