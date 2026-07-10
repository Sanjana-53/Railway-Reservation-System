// ============================================================
// Data Structures & Algorithms implementation
// Required: Array (seats), Queue (waiting list), LinkedList
// (booking records), Stack (undo cancellation), HashMap
// (passenger search).
// ============================================================

// ---------- Queue (FIFO) ----------
class QNode<T> {
  value: T;
  next: QNode<T> | null = null;
  constructor(value: T) {
    this.value = value;
  }
}

export class Queue<T> {
  private head: QNode<T> | null = null;
  private tail: QNode<T> | null = null;
  private _size = 0;

  enqueue(value: T): void {
    const node = new QNode(value);
    if (!this.tail) {
      this.head = this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this._size++;
  }

  dequeue(): T | undefined {
    if (!this.head) return undefined;
    const value = this.head.value;
    this.head = this.head.next;
    if (!this.head) this.tail = null;
    this._size--;
    return value;
  }

  peek(): T | undefined {
    return this.head?.value;
  }

  get size(): number {
    return this._size;
  }

  isEmpty(): boolean {
    return this._size === 0;
  }

  toArray(): T[] {
    const out: T[] = [];
    let cur = this.head;
    while (cur) {
      out.push(cur.value);
      cur = cur.next;
    }
    return out;
  }

  static fromArray<T>(arr: T[]): Queue<T> {
    const q = new Queue<T>();
    arr.forEach((v) => q.enqueue(v));
    return q;
  }

  remove(predicate: (v: T) => boolean): boolean {
    // rebuild queue without first matching element
    const arr = this.toArray().filter((v) => !predicate(v));
    if (arr.length === this._size) return false;
    this.head = this.tail = null;
    this._size = 0;
    arr.forEach((v) => this.enqueue(v));
    return true;
  }
}

// ---------- Singly Linked List (booking records) ----------
class LLNode<T> {
  value: T;
  next: LLNode<T> | null = null;
  constructor(value: T) {
    this.value = value;
  }
}

export class LinkedList<T> {
  private head: LLNode<T> | null = null;
  private _size = 0;

  prepend(value: T): void {
    const node = new LLNode(value);
    node.next = this.head;
    this.head = node;
    this._size++;
  }

  append(value: T): void {
    const node = new LLNode(value);
    if (!this.head) {
      this.head = node;
    } else {
      let cur = this.head;
      while (cur.next) cur = cur.next;
      cur.next = node;
    }
    this._size++;
  }

  remove(predicate: (v: T) => boolean): boolean {
    if (!this.head) return false;
    if (predicate(this.head.value)) {
      this.head = this.head.next;
      this._size--;
      return true;
    }
    let cur = this.head;
    while (cur.next) {
      if (predicate(cur.next.value)) {
        cur.next = cur.next.next;
        this._size--;
        return true;
      }
      cur = cur.next;
    }
    return false;
  }

  find(predicate: (v: T) => boolean): T | undefined {
    let cur = this.head;
    while (cur) {
      if (predicate(cur.value)) return cur.value;
      cur = cur.next;
    }
    return undefined;
  }

  filter(predicate: (v: T) => boolean): T[] {
    const out: T[] = [];
    let cur = this.head;
    while (cur) {
      if (predicate(cur.value)) out.push(cur.value);
      cur = cur.next;
    }
    return out;
  }

  get size(): number {
    return this._size;
  }

  toArray(): T[] {
    const out: T[] = [];
    let cur = this.head;
    while (cur) {
      out.push(cur.value);
      cur = cur.next;
    }
    return out;
  }

  static fromArray<T>(arr: T[]): LinkedList<T> {
    const ll = new LinkedList<T>();
    // prepend in reverse to preserve order
    for (let i = arr.length - 1; i >= 0; i--) ll.prepend(arr[i]);
    return ll;
  }
}

// ---------- Stack (LIFO for undo cancellation) ----------
export class Stack<T> {
  private items: T[] = [];
  push(value: T): void {
    this.items.push(value);
  }
  pop(): T | undefined {
    return this.items.pop();
  }
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }
  get size(): number {
    return this.items.length;
  }
  isEmpty(): boolean {
    return this.items.length === 0;
  }
  toArray(): T[] {
    return [...this.items].reverse();
  }
  static fromArray<T>(arr: T[]): Stack<T> {
    const s = new Stack<T>();
    s.items = [...arr];
    return s;
  }
}

// ---------- HashMap (passenger search) ----------
// Thin wrapper over native Map to make intent explicit and
// support serialization to/from arrays.
export class HashMap<K, V> {
  private map = new Map<K, V>();
  set(k: K, v: V): void {
    this.map.set(k, v);
  }
  get(k: K): V | undefined {
    return this.map.get(k);
  }
  has(k: K): boolean {
    return this.map.has(k);
  }
  delete(k: K): boolean {
    return this.map.delete(k);
  }
  values(): V[] {
    return Array.from(this.map.values());
  }
  entries(): [K, V][] {
    return Array.from(this.map.entries());
  }
  get size(): number {
    return this.map.size;
  }
  static fromEntries<K, V>(entries: [K, V][]): HashMap<K, V> {
    const m = new HashMap<K, V>();
    entries.forEach(([k, v]) => m.set(k, v));
    return m;
  }
}

// ---------- Seat Array (2D coach matrix) ----------
// A fixed size array representing seats in a coach.
export class SeatArray {
  seats: Array<{ id: string; status: "AVAILABLE" | "BOOKED" }>;
  constructor(capacity: number, prefix = "S") {
    this.seats = Array.from({ length: capacity }, (_, i) => ({
      id: `${prefix}${i + 1}`,
      status: "AVAILABLE",
    }));
  }
  available(): string[] {
    return this.seats.filter((s) => s.status === "AVAILABLE").map((s) => s.id);
  }
  book(count: number): string[] {
    const picked: string[] = [];
    for (const s of this.seats) {
      if (picked.length >= count) break;
      if (s.status === "AVAILABLE") {
        s.status = "BOOKED";
        picked.push(s.id);
      }
    }
    return picked;
  }
  release(ids: string[]): void {
    for (const s of this.seats) {
      if (ids.includes(s.id)) s.status = "AVAILABLE";
    }
  }
  bookedCount(): number {
    return this.seats.filter((s) => s.status === "BOOKED").length;
  }
}
