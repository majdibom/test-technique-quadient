type Comparator<T> = (a: T, b: T) => number;

// The selection is a max-heap with its last-ranked item at the root: every other item is compared
// with that root once and replaces it in O(log count), so m items cost O(m log count) instead of
// a full sort. The heap is only built once the selection is full, so selecting every item costs a
// plain sort. Items that compare equal may come in any order, unlike with a stable sort.
export function selectFirst<T>(items: Iterable<T>, count: number, compare: Comparator<T>): T[] {
  const selection: T[] = [];
  if (count < 1) {
    return selection;
  }

  for (const item of items) {
    if (selection.length < count) {
      selection.push(item);
      if (selection.length === count) {
        buildHeap(selection, compare);
      }
    } else if (compare(item, selection[0]!) < 0) {
      selection[0] = item;
      siftDown(selection, 0, compare);
    }
  }
  return selection.sort(compare);
}

function buildHeap<T>(heap: T[], compare: Comparator<T>): void {
  for (let index = Math.floor(heap.length / 2) - 1; index >= 0; index--) {
    siftDown(heap, index, compare);
  }
}

function siftDown<T>(heap: T[], index: number, compare: Comparator<T>): void {
  const item = heap[index]!;
  for (;;) {
    let child = 2 * index + 1;
    if (child >= heap.length) {
      break;
    }
    if (child + 1 < heap.length && compare(heap[child + 1]!, heap[child]!) > 0) {
      child++;
    }
    if (compare(heap[child]!, item) <= 0) {
      break;
    }
    heap[index] = heap[child]!;
    index = child;
  }
  heap[index] = item;
}
