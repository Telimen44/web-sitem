import { read, save, type Learner, type Report } from "./rules.ts";
export interface ProfileData {
  skills: Learner;
  last: Report;
  lastMode?: string;
}
interface Entry {
  id: string;
  name: string;
}
const empty = (): ProfileData => ({ skills: {}, last: {} });
export class Profiles {
  entries = read<Entry[]>("v2.people", []);
  active = read<string>("v2.active", "guest");
  private memory = new Map<string, ProfileData>();
  legacy = read<{ last: Report; total: Report } | null>("v2.legacy", null);
  constructor() {
    if (!this.entries.some((e) => e.id === this.active)) this.active = "guest";
    if (!this.legacy) {
      const last = read<Report>("last", {}),
        total = read<Report>("progress", {});
      if (Object.keys(last).length || Object.keys(total).length) {
        this.legacy = { last, total };
        save("v2.legacy", this.legacy);
      }
    }
  }
  data(id = this.active) {
    if (!this.memory.has(id))
      this.memory.set(id, read<ProfileData>("v2.profile." + id, empty()));
    return this.memory.get(id)!;
  }
  persist(id = this.active) {
    save("v2.profile." + id, this.data(id));
  }
  choose(id: string) {
    if (id !== "guest" && !this.entries.some((e) => e.id === id)) return;
    this.active = id;
    save("v2.active", id);
  }
  create(name: string) {
    const clean = name.trim().slice(0, 48);
    if (!clean) return;
    const id = crypto.randomUUID();
    this.entries.push({ id, name: clean });
    save("v2.people", this.entries);
    this.choose(id);
  }
  rename(name: string) {
    const e = this.entries.find((v) => v.id === this.active);
    if (e && name.trim()) {
      e.name = name.trim().slice(0, 48);
      save("v2.people", this.entries);
    }
  }
  remove() {
    const id = this.active;
    if (id === "guest") return;
    this.choose("guest");
    this.entries = this.entries.filter((e) => e.id !== id);
    save("v2.people", this.entries);
    this.memory.delete(id);
    try {
      localStorage.removeItem("renk-atolyesi.v2.profile." + id);
    } catch {
      /* Session-only storage */
    }
  }
}
