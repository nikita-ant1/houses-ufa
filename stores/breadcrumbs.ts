import type { RouteLocationRaw } from 'vue-router';

export interface BreadcrumbItem {
  label: string,
  to?: RouteLocationRaw
}

interface State {
  items: BreadcrumbItem[],
}

export const useBreadcrumbsStore = defineStore('breadcrumbsStore', {
  state: (): State => ({
    items: []
  }),
  actions: {
    push(item: BreadcrumbItem): void {
      this.items.push(item);
    },
    pop(): void {
      this.items.pop();
    },
    set(items: BreadcrumbItem[]) {
      this.items = items;
    },
    reset() {
      this.items = [];
    }
  },
});
