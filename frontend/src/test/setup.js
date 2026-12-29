import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { JSDOM } from "jsdom";

const testStorage = new JSDOM("", { url: "http://localhost" }).window
  .localStorage;
vi.stubGlobal("localStorage", testStorage);
Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: testStorage,
});

HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
